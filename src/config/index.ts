import type { ProjectType } from '@/core/types'
import { webComponents, getWebComponentByType, createWebNode } from './web-components'
import { uniappComponents, getUniappComponentByType, createUniappNode } from './uniapp-components'
import type { ComponentNode } from '@/core/types'
import type { ComponentDef } from './web-components'

export { webComponents, uniappComponents, getWebComponentByType, getUniappComponentByType }

/** 自定义组件：仅配置组件名，无预定义属性 */
export const customComponentDef: ComponentDef = {
  type: 'Custom',
  name: '自定义组件',
  tag: 'div',
  defaultData: { tagName: 'div', className: '', style: {} },
  props: { tagName: '组件名', className: '类名', style: '样式' }
}

export function getComponentsByProjectType(projectType: ProjectType): ComponentDef[] {
  return projectType === 'web' ? webComponents : uniappComponents
}

export function createNode(projectType: ProjectType, type: string, id: string): ComponentNode | null {
  if (type === 'Custom') {
    return {
      id,
      type: 'Custom',
      name: '自定义组件',
      data: { ...customComponentDef.defaultData }
    }
  }
  if (projectType === 'web') {
    const def = getWebComponentByType(type)
    return def ? createWebNode(def, id) : null
  }
  const def = getUniappComponentByType(type)
  return def ? createUniappNode(def, id) : null
}
