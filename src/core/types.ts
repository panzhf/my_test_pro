/** 项目类型：Web 或 小程序(UniApp) */
export type ProjectType = 'web' | 'miniapp'

/** 布局模式 */
export type LayoutMode = 'flex' | 'absolute' | 'fixed'

/** 组件项：画布上的一个节点 */
export interface ComponentNode {
  id: string
  type: string
  name: string
  /** 组件属性，与 type 对应 */
  data: Record<string, unknown>
  /** 子节点（容器类组件） */
  children?: ComponentNode[]
  /** 外层 wrapper div 的布局样式（width/flex/margin/padding 等） */
  layout?: Record<string, string>
}

/** 页面接口配置 */
export interface ApiConfig {
  url: string
  method: string
  requestDesc?: string
  responseDesc?: string
}

/** Tab 配置（如顶部 Tab 切换） */
export interface TabConfig {
  key: string
  label: string
  /** 关联数据或接口说明 */
  dataKey?: string
}

/** List 配置（列表数据） */
export interface ListConfig {
  dataKey: string
  itemStructure?: string
}

/** 页面级配置 */
export interface PageConfig {
  title: string
  projectType: ProjectType
  layoutMode: LayoutMode
  /** 页面样式等 */
  style?: Record<string, string>
  /** Flex 主轴方向（仅 flex 模式有效） */
  flexDirection?: 'row' | 'column' | 'row-reverse' | 'column-reverse'
  /** Flex 换行 */
  flexWrap?: 'wrap' | 'nowrap' | 'wrap-reverse'
  /** 元素间距 */
  gap?: string
  /** 交叉轴对齐 */
  alignItems?: string
  /** 主轴对齐 */
  justifyContent?: string
  apis?: ApiConfig[]
  tabs?: TabConfig[]
  lists?: ListConfig[]
}

/** 完整设计稿 JSON 结构 */
export interface DesignSchema {
  page: PageConfig
  components: ComponentNode[]
  version?: string
}
