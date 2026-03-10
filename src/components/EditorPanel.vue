<template>
  <div class="editor-panel">
    <div class="panel-title">配置</div>
    <template v-if="activeNode">
      <div class="section">
        <div class="section-name">{{ activeNode.name }}</div>
        <div class="node-actions">
          <button type="button" class="btn-sm" @click="$emit('move-up', activeNode.id)">上移</button>
          <button type="button" class="btn-sm" @click="$emit('move-down', activeNode.id)">下移</button>
          <button type="button" class="btn-sm danger" @click="$emit('delete-node', activeNode.id)">删除</button>
        </div>
        <div v-for="(label, key) in propLabels" :key="key" class="field">
          <label>{{ label }}</label>
          <input
            v-if="key !== 'style'"
            :value="(activeNode.data as Record<string, unknown>)[key]"
            @input="updateProp(key, ($event.target as HTMLInputElement).value)"
          />
          <input
            v-else
            type="text"
            placeholder="如 width:100px"
            :value="styleStr"
            @input="updateStyle(($event.target as HTMLInputElement).value)"
          />
        </div>
      </div>
    </template>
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
import { computed } from 'vue'
import type { ComponentNode, PageConfig, ApiConfig, TabConfig, ListConfig } from '@/core/types'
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
}
.section {
  margin-bottom: 16px;
}
.section-name {
  font-size: 12px;
  color: #666;
  margin-bottom: 8px;
}
.field {
  margin-bottom: 8px;
}
.field label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 2px;
}
.field input,
.field select {
  width: 100%;
  padding: 6px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
}
.btn-add {
  margin-bottom: 8px;
  padding: 4px 8px;
  font-size: 12px;
  color: #1890ff;
  background: none;
  border: 1px dashed #1890ff;
  border-radius: 4px;
  cursor: pointer;
}
.api-item {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 8px;
}
.api-item input,
.api-item select {
  flex: 1;
  min-width: 80px;
  padding: 4px 6px;
  font-size: 12px;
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
.node-actions {
  display: flex;
  gap: 6px;
  margin-bottom: 8px;
}
.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
.btn-sm.danger {
  color: #f5222d;
  border-color: #ffccc7;
}
</style>
