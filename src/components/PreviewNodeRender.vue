<template>
  <component
    :is="tag"
    v-if="tag"
    class="node-render"
    :class="(node.data?.className as string) || (node.data?.class as string)"
    :style="(node.data?.style as Record<string, string>) || {}"
  >
    <template v-if="textContent !== undefined">{{ textContent }}</template>
    <template v-else-if="node.type === 'Image' || (node.type === 'Image' && node.data?.src)">
      [图: {{ node.data?.src || '未设置' }}]
    </template>
    <template v-else>[{{ node.name }}]</template>
  </component>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ComponentNode } from '@/core/types'
import type { ProjectType } from '@/core/types'
import { getWebComponentByType, getUniappComponentByType, customComponentDef } from '@/config'

const props = defineProps<{
  node: ComponentNode
  projectType: ProjectType
}>()

const tag = computed(() => {
  if (props.node.type === 'Custom' && props.node.data?.tagName) {
    return String(props.node.data.tagName)
  }
  if (props.projectType === 'web') {
    const def = getWebComponentByType(props.node.type)
    return def?.tag || 'div'
  }
  const def = getUniappComponentByType(props.node.type)
  return def?.tag || 'view'
})

const textContent = computed(() => {
  const d = props.node.data
  if (d?.text !== undefined && d?.text !== '') return String(d.text)
  return undefined
})
</script>

<style scoped>
.node-render {
  display: inline-block;
  min-height: 20px;
}
</style>
