<template>
  <div class="preview-container" ref="containerRef">
    <!-- 小程序模式：375px 手机框 -->
    <div v-if="page.projectType === 'miniapp'" class="phone-frame">
      <div class="phone-status-bar">
        <span>9:41</span>
        <span class="phone-icons">●●●</span>
      </div>
      <div
        class="preview-canvas"
        :class="`layout-${page.layoutMode}`"
        :style="canvasStyle"
        @dragover.prevent
        @drop="onDrop"
      >
        <draggable
          v-model="localList"
          item-key="id"
          group="componentsGroup"
          ghost-class="ghost"
          chosen-class="chosen"
          class="canvas-list"
          @end="onDragEnd"
        >
          <template #item="{ element }">
            <div
              class="preview-node"
              :class="{ active: activeId === element.id }"
              :style="element.layout || {}"
              @click.stop="selectNode(element.id)"
            >
              <preview-node-render :node="element" :project-type="page.projectType" />
            </div>
          </template>
        </draggable>
        <div v-if="localList.length === 0" class="empty-tip">拖拽左侧组件到此处，或点击组件添加</div>
      </div>
    </div>

    <!-- Web 模式：普通全宽画布 -->
    <div v-else
      class="preview-canvas"
      :class="`layout-${page.layoutMode}`"
      :style="canvasStyle"
      @dragover.prevent
      @drop="onDrop"
    >
      <draggable
        v-model="localList"
        item-key="id"
        group="componentsGroup"
        ghost-class="ghost"
        chosen-class="chosen"
        class="canvas-list"
        @end="onDragEnd"
      >
        <template #item="{ element }">
          <div
            class="preview-node"
            :class="{ active: activeId === element.id }"
            :style="element.layout || {}"
            @click.stop="selectNode(element.id)"
          >
            <preview-node-render :node="element" :project-type="page.projectType" />
          </div>
        </template>
      </draggable>
      <div v-if="localList.length === 0" class="empty-tip">拖拽左侧组件到此处，或点击组件添加</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import draggable from 'vuedraggable'
import type { DesignSchema, ComponentNode, PageConfig } from '@/core/types'
import PreviewNodeRender from './PreviewNodeRender.vue'

const props = defineProps<{
  schema: DesignSchema
  activeId: string | null
}>()

const emit = defineEmits<{
  'update:components': [ComponentNode[]]
  'select': [string | null]
}>()

const containerRef = ref<HTMLElement | null>(null)

const page = computed(() => props.schema.page)
const localList = computed({
  get: () => props.schema.components,
  set: (val: ComponentNode[]) => emit('update:components', val)
})

const canvasStyle = computed(() => {
  const p = page.value
  const s = p.style || {}
  const style: Record<string, string | undefined> = {
    ...s,
    position: p.layoutMode === 'fixed' ? 'fixed' : 'relative',
    minHeight: '200px'
  }

  if (p.layoutMode === 'flex') {
    style.display = 'flex'
    style.flexDirection = p.flexDirection || 'column'
    style.flexWrap = p.flexWrap || 'nowrap'
    if (p.gap) style.gap = p.gap
    if (p.alignItems) style.alignItems = p.alignItems
    if (p.justifyContent) style.justifyContent = p.justifyContent
  } else {
    style.display = 'block'
  }

  return style
})

function selectNode(id: string | null) {
  emit('select', id)
}

function onDrop(e: DragEvent) {
  const raw = e.dataTransfer?.getData('application/json')
  if (!raw) return
  try {
    const node = JSON.parse(raw) as ComponentNode
    localList.value = [...localList.value, node]
    emit('select', node.id)
  } catch (_) {}
}

function onDragEnd() {
  // 顺序已由 v-model 更新
}
</script>

<style scoped>
.preview-container {
  flex: 1;
  overflow: auto;
  padding: 16px;
  background: #fafafa;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

/* Web 模式：全宽撑满 */
.preview-container > .preview-canvas {
  width: 100%;
  min-height: 400px;
  background: #fff;
  border: 1px dashed #ddd;
  border-radius: 8px;
  padding: 12px;
}

/* 手机框（小程序 375px） */
.phone-frame {
  width: 375px;
  min-width: 375px;
  background: #fff;
  border-radius: 28px;
  border: 8px solid #222;
  box-shadow: 0 8px 32px rgba(0,0,0,0.18);
  overflow: hidden;
}

.phone-status-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 16px;
  background: #f5f5f5;
  font-size: 11px;
  color: #333;
  border-bottom: 1px solid #e0e0e0;
}

.phone-icons {
  letter-spacing: 2px;
  font-size: 9px;
}

.phone-frame .preview-canvas {
  min-height: 600px;
  background: #fff;
  padding: 10px;
  overflow-y: auto;
}

.preview-canvas.layout-absolute,
.preview-canvas.layout-fixed {
  position: relative;
}

.canvas-list {
  min-height: 120px;
  width: 100%;
}

.preview-node {
  padding: 4px 8px;
  margin: 2px 0;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  box-sizing: border-box;
}

.preview-node:hover {
  border-color: #ccc;
}

.preview-node.active {
  border-color: #1890ff;
  background: rgba(24,144,255,0.06);
}

.ghost {
  opacity: 0.5;
  background: #e6f7ff;
}

.chosen {
  background: #f0f0f0;
}

.empty-tip {
  color: #999;
  text-align: center;
  padding: 24px;
  font-size: 13px;
}
</style>
