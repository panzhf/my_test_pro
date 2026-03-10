<template>
  <div class="editor-panel">
    <div class="panel-title">配置</div>

    <!-- 节点配置 -->
    <template v-if="activeNode">
      <div class="section">
        <div class="section-header">
          <span class="section-name">{{ activeNode.name }}</span>
          <div class="node-actions">
            <button type="button" class="btn-sm" @click="$emit('move-up', activeNode.id)">↑</button>
            <button type="button" class="btn-sm" @click="$emit('move-down', activeNode.id)">↓</button>
            <button type="button" class="btn-sm danger" @click="$emit('delete-node', activeNode.id)">删除</button>
          </div>
        </div>

        <!-- 组件属性 -->
        <div v-for="(label, key) in propLabels" :key="key" class="field">
          <label>{{ label }}</label>

          <!-- 图片地址：上传按钮 + URL输入 -->
          <template v-if="key === 'src' && isImageNode">
            <div class="image-upload-wrap">
              <input
                class="url-input"
                :value="(activeNode.data as Record<string, unknown>)[key] as string"
                placeholder="图片地址 URL"
                @input="updateProp(key, ($event.target as HTMLInputElement).value)"
              />
              <label class="upload-btn">
                上传
                <input type="file" accept="image/*" style="display:none" @change="handleImageUpload" />
              </label>
            </div>
            <!-- 图片预览 -->
            <div v-if="activeNode.data?.src" class="image-preview">
              <img :src="String(activeNode.data.src)" alt="预览" />
            </div>
          </template>

          <!-- 裁剪模式（uniapp Image）：下拉选择 -->
          <select
            v-else-if="key === 'mode' && activeNode.type === 'Image' && projectType === 'miniapp'"
            :value="(activeNode.data as Record<string, unknown>)[key] as string"
            @change="updateProp(key, ($event.target as HTMLSelectElement).value)"
          >
            <option value="scaleToFill">scaleToFill（拉伸填满）</option>
            <option value="aspectFit">aspectFit（等比完整）</option>
            <option value="aspectFill">aspectFill（等比裁剪）</option>
            <option value="widthFix">widthFix（宽度固定）</option>
            <option value="heightFix">heightFix（高度固定）</option>
            <option value="top">top（顶部裁剪）</option>
            <option value="bottom">bottom（底部裁剪）</option>
            <option value="center">center（中部裁剪）</option>
            <option value="left">left（左侧裁剪）</option>
            <option value="right">right（右侧裁剪）</option>
            <option value="top left">top left（左上）</option>
            <option value="top right">top right（右上）</option>
            <option value="bottom left">bottom left（左下）</option>
            <option value="bottom right">bottom right（右下）</option>
          </select>

          <!-- 样式字符串输入 -->
          <input
            v-else-if="key === 'style'"
            type="text"
            placeholder="如 color:red; font-size:14px"
            :value="styleStr"
            @input="updateStyle(($event.target as HTMLInputElement).value)"
          />

          <!-- 普通文本输入 -->
          <input
            v-else
            :value="(activeNode.data as Record<string, unknown>)[key] as string"
            @input="updateProp(key, ($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>

      <!-- 元素布局配置 -->
      <div class="section">
        <div class="section-name collapsible" @click="showLayoutSection = !showLayoutSection">
          元素布局
          <span class="toggle">{{ showLayoutSection ? '▾' : '▸' }}</span>
        </div>
        <template v-if="showLayoutSection">
          <div class="field">
            <label>显示方式</label>
            <select :value="nodeLayout.display || ''" @change="updateLayout('display', ($event.target as HTMLSelectElement).value)">
              <option value="">默认</option>
              <option value="block">block</option>
              <option value="inline-block">inline-block</option>
              <option value="flex">flex</option>
              <option value="inline-flex">inline-flex</option>
              <option value="none">none（隐藏）</option>
            </select>
          </div>
          <div class="field-row">
            <div class="field half">
              <label>宽度</label>
              <input :value="nodeLayout.width || ''" placeholder="如 100px / 50%" @input="updateLayout('width', ($event.target as HTMLInputElement).value)" />
            </div>
            <div class="field half">
              <label>高度</label>
              <input :value="nodeLayout.height || ''" placeholder="如 40px / auto" @input="updateLayout('height', ($event.target as HTMLInputElement).value)" />
            </div>
          </div>
          <div class="field">
            <label>Flex</label>
            <input :value="nodeLayout.flex || ''" placeholder="如 1 / 0 0 50%" @input="updateLayout('flex', ($event.target as HTMLInputElement).value)" />
          </div>
          <div class="field">
            <label>外边距 margin</label>
            <input :value="nodeLayout.margin || ''" placeholder="如 8px / 4px 8px" @input="updateLayout('margin', ($event.target as HTMLInputElement).value)" />
          </div>
          <div class="field">
            <label>内边距 padding</label>
            <input :value="nodeLayout.padding || ''" placeholder="如 12px" @input="updateLayout('padding', ($event.target as HTMLInputElement).value)" />
          </div>
          <div class="field">
            <label>alignSelf</label>
            <select :value="nodeLayout.alignSelf || ''" @change="updateLayout('alignSelf', ($event.target as HTMLSelectElement).value)">
              <option value="">默认</option>
              <option value="flex-start">flex-start</option>
              <option value="flex-end">flex-end</option>
              <option value="center">center</option>
              <option value="stretch">stretch</option>
            </select>
          </div>
          <div class="field">
            <label>overflow</label>
            <select :value="nodeLayout.overflow || ''" @change="updateLayout('overflow', ($event.target as HTMLSelectElement).value)">
              <option value="">默认</option>
              <option value="visible">visible</option>
              <option value="hidden">hidden</option>
              <option value="auto">auto</option>
              <option value="scroll">scroll</option>
            </select>
          </div>
        </template>
      </div>
    </template>

    <!-- 页面配置 -->
    <template v-else>
      <div class="section">
        <div class="section-name">页面设置</div>
        <div class="field">
          <label>标题</label>
          <input :value="page.title" @input="updatePage('title', ($event.target as HTMLInputElement).value)" />
        </div>
        <div class="field">
          <label>布局模式</label>
          <select :value="page.layoutMode" @change="updatePage('layoutMode', ($event.target as HTMLSelectElement).value)">
            <option value="flex">Flex</option>
            <option value="absolute">绝对定位</option>
            <option value="fixed">固定定位</option>
          </select>
        </div>
      </div>

      <!-- Flex 布局配置（仅 flex 模式显示） -->
      <div v-if="page.layoutMode === 'flex'" class="section">
        <div class="section-name">Flex 布局</div>
        <div class="field">
          <label>排列方向</label>
          <select :value="page.flexDirection || 'column'" @change="updatePage('flexDirection', ($event.target as HTMLSelectElement).value)">
            <option value="column">column（纵向）</option>
            <option value="row">row（横向）</option>
            <option value="row-reverse">row-reverse</option>
            <option value="column-reverse">column-reverse</option>
          </select>
        </div>
        <div class="field">
          <label>换行</label>
          <select :value="page.flexWrap || 'nowrap'" @change="updatePage('flexWrap', ($event.target as HTMLSelectElement).value)">
            <option value="nowrap">不换行</option>
            <option value="wrap">自动换行</option>
            <option value="wrap-reverse">反向换行</option>
          </select>
        </div>
        <div class="field">
          <label>间距 gap</label>
          <input :value="page.gap || ''" placeholder="如 8px / 8px 12px" @input="updatePage('gap', ($event.target as HTMLInputElement).value)" />
        </div>
        <div class="field">
          <label>alignItems</label>
          <select :value="page.alignItems || ''" @change="updatePage('alignItems', ($event.target as HTMLSelectElement).value)">
            <option value="">默认</option>
            <option value="flex-start">flex-start</option>
            <option value="flex-end">flex-end</option>
            <option value="center">center</option>
            <option value="stretch">stretch</option>
            <option value="baseline">baseline</option>
          </select>
        </div>
        <div class="field">
          <label>justifyContent</label>
          <select :value="page.justifyContent || ''" @change="updatePage('justifyContent', ($event.target as HTMLSelectElement).value)">
            <option value="">默认</option>
            <option value="flex-start">flex-start</option>
            <option value="flex-end">flex-end</option>
            <option value="center">center</option>
            <option value="space-between">space-between</option>
            <option value="space-around">space-around</option>
            <option value="space-evenly">space-evenly</option>
          </select>
        </div>
      </div>

      <!-- 接口配置 -->
      <div class="section">
        <div class="section-name">接口</div>
        <button type="button" class="btn-add" @click="addApi">+ 添加接口</button>
        <div v-for="(api, i) in page.apis" :key="i" class="api-item">
          <input v-model="api.url" placeholder="URL" />
          <select v-model="api.method">
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
          <input v-model="api.requestDesc" placeholder="请求说明" />
          <input v-model="api.responseDesc" placeholder="返回说明" />
          <button type="button" class="btn-del" @click="removeApi(i)">删除</button>
        </div>
      </div>

      <!-- Tab / List -->
      <div class="section">
        <div class="section-name">Tab / List</div>
        <button type="button" class="btn-add" @click="addTab">+ Tab</button>
        <button type="button" class="btn-add" @click="addList">+ List</button>
        <div v-for="(tab, i) in page.tabs" :key="'t'+i" class="field">
          <label>Tab {{ i+1 }}</label>
          <input v-model="tab.label" placeholder="标签" />
          <input v-model="tab.key" placeholder="key" />
          <button type="button" class="btn-del" @click="removeTab(i)">删</button>
        </div>
        <div v-for="(list, i) in page.lists" :key="'l'+i" class="field">
          <label>List {{ i+1 }}</label>
          <input v-model="list.dataKey" placeholder="dataKey" />
          <input v-model="list.itemStructure" placeholder="列表项结构说明" />
          <button type="button" class="btn-del" @click="removeList(i)">删</button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ComponentNode, PageConfig } from '@/core/types'
import { getWebComponentByType, getUniappComponentByType, customComponentDef } from '@/config'

const props = defineProps<{
  page: PageConfig
  activeNode: ComponentNode | null
  projectType: 'web' | 'miniapp'
}>()

const emit = defineEmits<{
  'update:page': [PageConfig]
  'update:node': [ComponentNode]
  'move-up': [string]
  'move-down': [string]
  'delete-node': [string]
}>()

const showLayoutSection = ref(false)

const isImageNode = computed(() => props.activeNode?.type === 'Image')

const propLabels = computed(() => {
  const n = props.activeNode
  if (!n) return {}
  if (n.type === 'Custom') return customComponentDef.props || {}
  const def = props.projectType === 'web' ? getWebComponentByType(n.type) : getUniappComponentByType(n.type)
  return def?.props || {}
})

const styleStr = computed(() => {
  const s = props.activeNode?.data?.style as Record<string, string> | undefined
  if (!s || typeof s !== 'object') return ''
  return Object.entries(s).map(([k, v]) => `${k}:${v}`).join('; ')
})

const nodeLayout = computed(() => props.activeNode?.layout || {})

function updatePage<K extends keyof PageConfig>(key: K, value: PageConfig[K]) {
  emit('update:page', { ...props.page, [key]: value })
}

function updateProp(key: string, value: string) {
  if (!props.activeNode) return
  const data = { ...props.activeNode.data, [key]: value }
  emit('update:node', { ...props.activeNode, data })
}

function updateStyle(str: string) {
  if (!props.activeNode) return
  const style: Record<string, string> = {}
  str.split(';').forEach(part => {
    const [k, v] = part.split(':').map(s => s?.trim())
    if (k && v) style[k] = v
  })
  const data = { ...props.activeNode.data, style }
  emit('update:node', { ...props.activeNode, data })
}

function updateLayout(key: string, value: string) {
  if (!props.activeNode) return
  const layout: Record<string, string> = { ...(props.activeNode.layout || {}) }
  if (value) {
    layout[key] = value
  } else {
    delete layout[key]
  }
  emit('update:node', { ...props.activeNode, layout })
}

function handleImageUpload(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    const base64 = e.target?.result as string
    updateProp('src', base64)
  }
  reader.readAsDataURL(file)
}

function addApi() {
  const apis = [...(props.page.apis || []), { url: '', method: 'GET', requestDesc: '', responseDesc: '' }]
  emit('update:page', { ...props.page, apis })
}

function removeApi(i: number) {
  const apis = (props.page.apis || []).filter((_, idx) => idx !== i)
  emit('update:page', { ...props.page, apis })
}

function addTab() {
  const tabs = [...(props.page.tabs || []), { key: '', label: '' }]
  emit('update:page', { ...props.page, tabs })
}

function removeTab(i: number) {
  const tabs = (props.page.tabs || []).filter((_, idx) => idx !== i)
  emit('update:page', { ...props.page, tabs })
}

function addList() {
  const lists = [...(props.page.lists || []), { dataKey: '', itemStructure: '' }]
  emit('update:page', { ...props.page, lists })
}

function removeList(i: number) {
  const lists = (props.page.lists || []).filter((_, idx) => idx !== i)
  emit('update:page', { ...props.page, lists })
}
</script>

<style scoped>
.editor-panel {
  width: 280px;
  min-width: 280px;
  background: #fff;
  border-left: 1px solid #e0e0e0;
  padding: 12px;
  overflow-y: auto;
}

.panel-title {
  font-weight: 600;
  margin-bottom: 12px;
  font-size: 14px;
}

.section {
  margin-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 12px;
}

.section:last-child {
  border-bottom: none;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.section-name {
  font-size: 12px;
  font-weight: 600;
  color: #555;
  margin-bottom: 8px;
}

.section-name.collapsible {
  cursor: pointer;
  user-select: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.toggle {
  font-size: 12px;
  color: #999;
}

.field {
  margin-bottom: 8px;
}

.field label {
  display: block;
  font-size: 11px;
  color: #888;
  margin-bottom: 3px;
}

.field input,
.field select,
.url-input {
  width: 100%;
  padding: 5px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 12px;
  box-sizing: border-box;
}

.field input:focus,
.field select:focus,
.url-input:focus {
  outline: none;
  border-color: #1890ff;
}

.field-row {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}

.field.half {
  flex: 1;
  margin-bottom: 0;
}

/* 图片上传 */
.image-upload-wrap {
  display: flex;
  gap: 6px;
  align-items: center;
}

.image-upload-wrap .url-input {
  flex: 1;
}

.upload-btn {
  display: inline-block;
  padding: 5px 10px;
  font-size: 12px;
  background: #1890ff;
  color: #fff;
  border-radius: 4px;
  cursor: pointer;
  white-space: nowrap;
  user-select: none;
}

.upload-btn:hover {
  background: #40a9ff;
}

.image-preview {
  margin-top: 6px;
  border: 1px solid #eee;
  border-radius: 4px;
  overflow: hidden;
  max-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fafafa;
}

.image-preview img {
  max-width: 100%;
  max-height: 120px;
  object-fit: contain;
}

/* 节点操作按钮 */
.node-actions {
  display: flex;
  gap: 4px;
}

.btn-sm {
  padding: 3px 7px;
  font-size: 11px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}

.btn-sm:hover {
  background: #f5f5f5;
}

.btn-sm.danger {
  color: #f5222d;
  border-color: #ffccc7;
}

.btn-sm.danger:hover {
  background: #fff1f0;
}

/* 接口 */
.btn-add {
  margin-bottom: 8px;
  padding: 4px 8px;
  font-size: 12px;
  color: #1890ff;
  background: none;
  border: 1px dashed #1890ff;
  border-radius: 4px;
  cursor: pointer;
  margin-right: 6px;
}

.api-item {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 8px;
  padding: 8px;
  background: #fafafa;
  border-radius: 4px;
}

.api-item input,
.api-item select {
  flex: 1;
  min-width: 80px;
  padding: 4px 6px;
  font-size: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.btn-del {
  padding: 2px 6px;
  font-size: 11px;
  color: #999;
  background: none;
  border: none;
  cursor: pointer;
}

.btn-del:hover {
  color: #f5222d;
}
</style>
