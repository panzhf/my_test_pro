<template>
  <div class="editor-view">
    <header class="top-bar">
      <h1 class="title">代码需求描述生成器</h1>
      <div class="actions">
        <button class="btn" @click="handleSave">保存 JSON</button>
        <button class="btn primary" @click="handleGenerateDoc">生成需求描述</button>
      </div>
    </header>
    <div class="main">
      <ComponentBar
        :project-type="schema.page.projectType"
        @update:project-type="schema.page.projectType = $event"
        @add-component="addComponent"
      />
      <PreviewContainer
        :schema="schema"
        :active-id="activeId"
        @update:components="schema.components = $event"
        @select="activeId = $event"
      />
      <EditorPanel
        :page="schema.page"
        :active-node="activeNode"
        :project-type="schema.page.projectType"
        @update:page="schema.page = $event"
        @update:node="updateActiveNode"
        @move-up="moveNode($event, -1)"
        @move-down="moveNode($event, 1)"
        @delete-node="deleteNode($event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue'
import ComponentBar from '@/components/ComponentBar.vue'
import PreviewContainer from '@/components/PreviewContainer.vue'
import EditorPanel from '@/components/EditorPanel.vue'
import type { DesignSchema, ComponentNode, PageConfig } from '@/core/types'
import { downloadJson, saveToLocalStorage, loadFromLocalStorage } from '@/core/export-json'
import { downloadDoc } from '@/core/export-doc'

const defaultPage: PageConfig = {
  title: '未命名页面',
  projectType: 'web',
  layoutMode: 'flex',
  apis: [],
  tabs: [],
  lists: []
}

const schema = reactive<DesignSchema>(loadFromLocalStorage() || {
  page: { ...defaultPage },
  components: [],
  version: '1.0'
})

const activeId = ref<string | null>(null)

const activeNode = computed(() => {
  if (!activeId.value) return null
  return schema.components.find(c => c.id === activeId.value) ?? null
})

function addComponent(node: ComponentNode) {
  schema.components = [...schema.components, node]
  activeId.value = node.id
}

function updateActiveNode(node: ComponentNode) {
  const idx = schema.components.findIndex(c => c.id === node.id)
  if (idx >= 0) {
    schema.components = schema.components.slice(0, idx).concat(node, schema.components.slice(idx + 1))
  }
}

function moveNode(id: string, delta: number) {
  const idx = schema.components.findIndex(c => c.id === id)
  if (idx < 0) return
  const next = idx + delta
  if (next < 0 || next >= schema.components.length) return
  const list = [...schema.components]
  ;[list[idx], list[next]] = [list[next], list[idx]]
  schema.components = list
}

function deleteNode(id: string) {
  schema.components = schema.components.filter(c => c.id !== id)
  if (activeId.value === id) activeId.value = null
}

function handleSave() {
  saveToLocalStorage(schema)
  downloadJson(schema)
}

function handleGenerateDoc() {
  saveToLocalStorage(schema)
  downloadDoc(schema)
}
</script>

<style scoped>
.editor-view {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  height: 52px;
  background: #001529;
  color: #fff;
}
.title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}
.actions {
  display: flex;
  gap: 8px;
}
.btn {
  padding: 6px 14px;
  font-size: 13px;
  border: 1px solid rgba(255,255,255,0.3);
  border-radius: 4px;
  background: transparent;
  color: #fff;
  cursor: pointer;
}
.btn:hover {
  background: rgba(255,255,255,0.1);
}
.btn.primary {
  background: #1890ff;
  border-color: #1890ff;
}
.btn.primary:hover {
  background: #40a9ff;
}
.main {
  display: flex;
  flex: 1;
  min-height: 0;
}
</style>
