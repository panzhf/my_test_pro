import type { ComponentNode } from '@/core/types'
import type { ComponentDef } from '@/config/web-components'

export const uniappComponents: ComponentDef[] = [
  {
    type: 'View',
    name: '视图',
    tag: 'view',
    defaultData: { class: '', style: {} },
    props: { class: '类名', style: '样式' }
  },
  {
    type: 'Text',
    name: '文本',
    tag: 'text',
    defaultData: { text: '文本内容', class: '', style: {} },
    props: { text: '文本', class: '类名', style: '样式' }
  },
  {
    type: 'Image',
    name: '图片',
    tag: 'image',
    defaultData: { src: '', mode: 'aspectFill', class: '', style: {} },
    props: { src: '图片地址', mode: '裁剪模式', class: '类名', style: '样式' }
  },
  {
    type: 'Button',
    name: '按钮',
    tag: 'button',
    defaultData: { text: '按钮', type: 'default', class: '', style: {} },
    props: { text: '按钮文字', type: '类型', class: '类名', style: '样式' }
  },
  {
    type: 'Input',
    name: '输入框',
    tag: 'input',
    defaultData: { placeholder: '请输入', type: 'text', class: '', style: {} },
    props: { placeholder: '占位符', type: '类型', class: '类名', style: '样式' }
  },
  {
    type: 'ScrollView',
    name: '滚动区域',
    tag: 'scroll-view',
    defaultData: { scrollY: true, class: '', style: {} },
    props: { scrollY: '纵向滚动', class: '类名', style: '样式' }
  }
]

export function createUniappNode(def: ComponentDef, id: string): ComponentNode {
  return {
    id,
    type: def.type,
    name: def.name,
    data: { ...def.defaultData }
  }
}

export function getUniappComponentByType(type: string): ComponentDef | undefined {
  return uniappComponents.find(c => c.type === type)
}
