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

    <!-- 需求描述弹窗 -->
    <Teleport to="body">
      <div v-if="showDocModal" class="modal-overlay" @click.self="showDocModal = false">
        <div class="modal-box">
          <div class="modal-header">
            <span class="modal-title">需求描述文档</span>
            <button class="modal-close" @click="showDocModal = false">×</button>
          </div>
          <div class="modal-body">
            <textarea ref="docTextareaRef" class="doc-textarea" :value="docContent" readonly spellcheck="false" />
          </div>
          <div class="modal-footer">
            <span v-if="copyTip" class="copy-tip">{{ copyTip }}</span>
            <button class="btn-modal copy" @click="copyDoc">复制全部</button>
            <button class="btn-modal download" @click="downloadDocFile">下载 .md</button>
            <button class="btn-modal" @click="showDocModal = false">关闭</button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, reactive, nextTick } from 'vue'
import ComponentBar from '@/components/ComponentBar.vue'
import PreviewContainer from '@/components/PreviewContainer.vue'
import EditorPanel from '@/components/EditorPanel.vue'
import type { DesignSchema, ComponentNode, PageConfig } from '@/core/types'
import { downloadJson, saveToLocalStorage, loadFromLocalStorage } from '@/core/export-json'
import { generateRequirementDoc, downloadDoc } from '@/core/export-doc'

const defaultPage: PageConfig = {
  title: '未命名页面',
  projectType: 'web',
  layoutMode: 'flex',
  flexDirection: 'column',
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

// ---- 需求描述弹窗 ----
const showDocModal = ref(false)
const docContent = ref('')
const docTextareaRef = ref<HTMLTextAreaElement | null>(null)
const copyTip = ref('')

function handleGenerateDoc() {
  saveToLocalStorage(schema)
  docContent.value = generateRequirementDoc(schema)
  showDocModal.value = true
  nextTick(() => {
    docTextareaRef.value?.focus()
  })
}

async function copyDoc() {
  try {
    await navigator.clipboard.writeText(docContent.value)
    copyTip.value = '已复制！'
    setTimeout(() => { copyTip.value = '' }, 2000)
  } catch {
    // 降级：选中 textarea 内容
    docTextareaRef.value?.select()
    document.execCommand('copy')
    copyTip.value = '已复制！'
    setTimeout(() => { copyTip.value = '' }, 2000)
  }
}

function downloadDocFile() {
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
  flex-shrink: 0;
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

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-box {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.2);
  width: 720px;
  max-width: 95vw;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.modal-close {
  background: none;
  border: none;
  font-size: 20px;
  line-height: 1;
  color: #999;
  cursor: pointer;
  padding: 0 4px;
}

.modal-close:hover {
  color: #333;
}

.modal-body {
  flex: 1;
  overflow: hidden;
  padding: 12px 20px;
}

.doc-textarea {
  width: 100%;
  height: 100%;
  min-height: 400px;
  resize: none;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  padding: 12px;
  font-size: 13px;
  font-family: 'Menlo', 'Monaco', 'Consolas', monospace;
  line-height: 1.6;
  color: #333;
  background: #fafafa;
  box-sizing: border-box;
  outline: none;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 20px;
  border-top: 1px solid #f0f0f0;
}

.copy-tip {
  font-size: 12px;
  color: #52c41a;
  margin-right: auto;
}

.btn-modal {
  padding: 6px 16px;
  font-size: 13px;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid #ddd;
  background: #fff;
  color: #333;
}

.btn-modal:hover {
  background: #f5f5f5;
}

.btn-modal.copy {
  background: #1890ff;
  color: #fff;
  border-color: #1890ff;
}

.btn-modal.copy:hover {
  background: #40a9ff;
}

.btn-modal.download {
  background: #52c41a;
  color: #fff;
  border-color: #52c41a;
}

.btn-modal.download:hover {
  background: #73d13d;
}
</style>
