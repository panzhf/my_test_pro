<template>
  <div class="component-bar">
    <div class="bar-title">组件</div>
    <div class="bar-type">
      <select :value="projectType" @change="$emit('update:projectType', ($event.target as HTMLSelectElement).value as 'web' | 'miniapp')">
        <option value="web">Web</option>
        <option value="miniapp">小程序</option>
      </select>
    </div>
    <div class="group" v-for="(group, gKey) in componentGroups" :key="gKey">
      <div class="group-name">{{ group.name }}</div>
      <div class="component-list">
        <div
          v-for="comp in group.list"
          :key="comp.type"
          class="component-item"
          draggable="true"
          @dragstart="onDragStart($event, comp)"
          @click="$emit('add-component', cloneForAdd(comp))"
        >
          {{ comp.name }}
        </div>
      </div>
    </div>
    <div class="group">
      <div class="group-name">特殊</div>
      <div class="component-list">
        <div
          class="component-item"
          draggable="true"
          @dragstart="onDragStart($event, customComp)"
          @click="$emit('add-component', cloneForAdd(customComp))"
        >
          自定义组件
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ProjectType } from '@/core/types'
import { getComponentsByProjectType, customComponentDef } from '@/config'
import { genId } from '@/core/utils'
import type { ComponentNode } from '@/core/types'

const props = defineProps<{ projectType: ProjectType }>()
const componentGroups = computed(() => {
  const list = getComponentsByProjectType(props.projectType)
  return [
    { name: '基础', list: list.map(c => ({ type: c.type, name: c.name, defaultData: c.defaultData })) }
  ]
})

const customComp = {
  type: 'Custom',
  name: '自定义组件',
  defaultData: { ...customComponentDef.defaultData }
}

function cloneForAdd(comp: { type: string; name: string; defaultData: Record<string, unknown> }): ComponentNode {
  return {
    id: genId(),
    type: comp.type,
    name: comp.name,
    data: { ...comp.defaultData }
  }
}

function onDragStart(e: DragEvent, comp: { type: string; name: string; defaultData: Record<string, unknown> }) {
  if (!e.dataTransfer) return
  const node = cloneForAdd(comp)
  e.dataTransfer.setData('application/json', JSON.stringify(node))
  e.dataTransfer.effectAllowed = 'copy'
}
</script>

<style scoped>
.component-bar {
  width: 200px;
  min-width: 200px;
  background: #f5f5f5;
  border-right: 1px solid #e0e0e0;
  padding: 12px;
  overflow-y: auto;
}
.bar-title {
  font-weight: 600;
  margin-bottom: 8px;
}
.bar-type select {
  width: 100%;
  padding: 6px 8px;
  margin-bottom: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}
.group-name {
  font-size: 12px;
  color: #666;
  margin-bottom: 6px;
}
.component-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.component-item {
  padding: 8px 10px;
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  cursor: grab;
  font-size: 13px;
}
.component-item:hover {
  border-color: #1890ff;
  color: #1890ff;
}
.component-item:active {
  cursor: grabbing;
}
</style>
