import type { DesignSchema, ComponentNode, LayoutMode, ProjectType } from './types'

function layoutDesc(mode: LayoutMode): string {
  const map: Record<LayoutMode, string> = {
    flex: '采用 Flex 布局，子元素按主轴排列，可配置对齐方式。',
    absolute: '采用绝对定位布局，子元素通过 top/left/right/bottom 定位。',
    fixed: '采用固定定位布局，子元素相对于视口固定。'
  }
  return map[mode] || ''
}

function componentTreeToMarkdown(nodes: ComponentNode[], indent = 0): string {
  const prefix = '  '.repeat(indent)
  return nodes
    .map(node => {
      const tag = (node.data?.tagName as string) || node.type
      const attrs = Object.entries(node.data || {})
        .filter(([k]) => !['style', 'children'].includes(k) && node.data?.[k] !== undefined && node.data?.[k] !== '')
        .map(([k, v]) => {
          // base64 图片数据截断，避免文档过长
          const val = String(v)
          if (k === 'src' && val.startsWith('data:')) return `${k}="[上传图片]"`
          return `${k}="${val}"`
        })
        .join(' ')
      const layoutInfo = node.layout && Object.keys(node.layout).length > 0
        ? ` 布局: { ${Object.entries(node.layout).map(([k, v]) => `${k}: ${v}`).join(', ')} }`
        : ''
      let line = `${prefix}- **${node.name}** (\`${tag}\`)${attrs ? ` ${attrs}` : ''}${layoutInfo}`
      if (node.children?.length) {
        line += '\n' + componentTreeToMarkdown(node.children, indent + 1)
      }
      return line
    })
    .join('\n')
}

export function generateRequirementDoc(schema: DesignSchema): string {
  const { page, components } = schema
  const lines: string[] = []

  lines.push('# 页面需求描述')
  lines.push('')
  lines.push('> 本文档由「代码需求描述生成器」生成，便于 Cursor 理解并实现页面。')
  lines.push('')

  lines.push('## 1. 项目类型')
  lines.push('')
  lines.push(page.projectType === 'web' ? '- **Web 前端**（HTML/CSS/JS 或 Vue/React 等）' : '- **小程序**（UniApp）')
  lines.push('')

  lines.push('## 2. 页面布局')
  lines.push('')
  lines.push(`- 布局模式：**${page.layoutMode}**`)
  lines.push(`- ${layoutDesc(page.layoutMode)}`)
  if (page.title) lines.push(`- 页面标题：${page.title}`)
  if (page.layoutMode === 'flex') {
    if (page.flexDirection) lines.push(`- 排列方向：${page.flexDirection}`)
    if (page.flexWrap && page.flexWrap !== 'nowrap') lines.push(`- 换行：${page.flexWrap}`)
    if (page.gap) lines.push(`- 间距：${page.gap}`)
    if (page.alignItems) lines.push(`- alignItems：${page.alignItems}`)
    if (page.justifyContent) lines.push(`- justifyContent：${page.justifyContent}`)
  }
  lines.push('')

  lines.push('## 3. 组件结构（自上而下）')
  lines.push('')
  if (components.length === 0) {
    lines.push('- 暂无组件，请在画布中拖拽添加。')
  } else {
    lines.push(componentTreeToMarkdown(components))
  }
  lines.push('')

  if (page.tabs?.length) {
    lines.push('## 4. Tab 配置')
    lines.push('')
    page.tabs.forEach(t => {
      lines.push(`- **${t.label}** (key: \`${t.key}\`)${t.dataKey ? ` 数据: ${t.dataKey}` : ''}`)
    })
    lines.push('')
  }

  if (page.lists?.length) {
    lines.push('## 5. List 数据')
    lines.push('')
    page.lists.forEach(l => {
      lines.push(`- **${l.dataKey}**${l.itemStructure ? ` 列表项结构：${l.itemStructure}` : ''}`)
    })
    lines.push('')
  }

  if (page.apis?.length) {
    lines.push('## 6. 接口说明')
    lines.push('')
    page.apis.forEach((api, i) => {
      lines.push(`### 接口 ${i + 1}`)
      lines.push(`- **URL**: \`${api.method} ${api.url}\``)
      if (api.requestDesc) lines.push(`- **请求说明**: ${api.requestDesc}`)
      if (api.responseDesc) lines.push(`- **返回说明**: ${api.responseDesc}`)
      lines.push('')
    })
  }

  lines.push('## 开发建议')
  lines.push('')
  lines.push('- 请根据上述组件结构与布局实现页面。')
  lines.push('- 样式请与布局模式（flex/absolute/fixed）一致。')
  lines.push('- 若有接口，请按说明对接请求与返回。')
  lines.push('')

  return lines.join('\n')
}

export function downloadDoc(schema: DesignSchema, filename = 'requirement.md') {
  const content = generateRequirementDoc(schema)
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
