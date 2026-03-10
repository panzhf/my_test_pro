import type { ComponentNode } from '@/core/types'

export interface ComponentDef {
  type: string
  name: string
  tag: string
  defaultData: Record<string, unknown>
  /** 可配置属性 key -> 展示名 */
  props?: Record<string, string>
}

export const webComponents: ComponentDef[] = [
  {
    type: 'Container',
    name: '容器',
    tag: 'div',
    defaultData: { className: '', style: {} },
    props: { className: '类名', style: '样式' }
  },
  {
    type: 'Text',
    name: '文本',
    tag: 'span',
    defaultData: { text: '文本内容', className: '', style: {} },
    props: { text: '文本', className: '类名', style: '样式' }
  },
  {
    type: 'Image',
    name: '图片',
    tag: 'img',
    defaultData: { src: '', alt: '', className: '', style: {} },
    props: { src: '图片地址', alt: '替代文字', className: '类名', style: '样式' }
  },
  {
    type: 'Button',
    name: '按钮',
    tag: 'button',
    defaultData: { text: '按钮', className: '', style: {} },
    props: { text: '按钮文字', className: '类名', style: '样式' }
  },
  {
    type: 'Input',
    name: '输入框',
    tag: 'input',
    defaultData: { placeholder: '请输入', type: 'text', className: '', style: {} },
    props: { placeholder: '占位符', type: '类型', className: '类名', style: '样式' }
  }
]

export function createWebNode(def: ComponentDef, id: string): ComponentNode {
  return {
    id,
    type: def.type,
    name: def.name,
    data: { ...def.defaultData }
  }
}

export function getWebComponentByType(type: string): ComponentDef | undefined {
  return webComponents.find(c => c.type === type)
}
