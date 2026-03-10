<template>
  <div class="preview-container" ref="containerRef">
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
  const s = page.value.style || {}
  return {
    ...s,
    display: page.value.layoutMode === 'flex' ? 'flex' : 'block',
    flexDirection: 'column',
    position: page.value.layoutMode === 'fixed' ? 'fixed' : 'relative',
    minHeight: '200px'
  }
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
}
.preview-canvas {
  min-height: 400px;
  background: #fff;
  border: 1px dashed #ddd;
  border-radius: 8px;
  padding: 12px;
}
.preview-canvas.layout-absolute,
.preview-canvas.layout-fixed {
  position: relative;
}
.canvas-list {
  min-height: 120px;
}
.preview-node {
  padding: 4px 8px;
  margin: 4px 0;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
}
.preview-node:hover {
  border-color: #ccc;
}
.preview-node.active {
  border-color: #1890ff;
  background: #e6f7ff;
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
