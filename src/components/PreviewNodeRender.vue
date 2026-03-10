<template>
  <div class="node-render" :style="(node.data?.style as Record<string, string>) || {}">
    <!-- 图片组件：渲染真实图片 -->
    <template v-if="isImage">
      <img
        v-if="node.data?.src"
        :src="String(node.data.src)"
        :alt="String(node.data.alt || '')"
        class="preview-img"
        :style="imgStyle"
      />
      <div v-else class="img-placeholder">
        <span>🖼 图片</span>
      </div>
    </template>

    <!-- 文本内容 -->
    <template v-else-if="textContent !== undefined">
      <component
        :is="renderTag"
        :class="(node.data?.className as string) || (node.data?.class as string)"
      >{{ textContent }}</component>
    </template>

    <!-- 输入框 -->
    <template v-else-if="node.type === 'Input'">
      <input
        class="preview-input"
        :placeholder="String(node.data?.placeholder || '请输入')"
        :type="String(node.data?.type || 'text')"
        disabled
      />
    </template>

    <!-- 按钮 -->
    <template v-else-if="node.type === 'Button'">
      <button
        class="preview-button"
        :class="node.data?.type ? `btn-${node.data.type}` : ''"
        :style="(node.data?.style as Record<string, string>) || {}"
      >{{ node.data?.text || '按钮' }}</button>
    </template>

    <!-- 容器 / ScrollView / 其他 -->
    <template v-else>
      <component
        :is="renderTag"
        :class="(node.data?.className as string) || (node.data?.class as string)"
        class="preview-container-node"
      >[{{ node.name }}]</component>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ComponentNode, ProjectType } from '@/core/types'
import { getWebComponentByType, getUniappComponentByType, customComponentDef } from '@/config'

const props = defineProps<{
  node: ComponentNode
  projectType: ProjectType
}>()

/** uniapp tag → 浏览器可渲染的 HTML 标签 */
const UNIAPP_TAG_MAP: Record<string, string> = {
  view: 'div',
  text: 'span',
  image: 'img',
  button: 'button',
  input: 'input',
  'scroll-view': 'div',
  'swiper': 'div',
  'swiper-item': 'div',
  navigator: 'a',
  'rich-text': 'div',
  'web-view': 'iframe',
  icon: 'span',
  progress: 'progress',
  slider: 'input',
  switch: 'input',
  label: 'label',
  picker: 'select',
  textarea: 'textarea',
}

const isImage = computed(() => props.node.type === 'Image')

/** 渲染用的浏览器标签（总是 HTML 兼容的） */
const renderTag = computed(() => {
  if (props.node.type === 'Custom' && props.node.data?.tagName) {
    return String(props.node.data.tagName)
  }
  if (props.projectType === 'web') {
    return getWebComponentByType(props.node.type)?.tag || 'div'
  }
  const uniTag = getUniappComponentByType(props.node.type)?.tag || 'view'
  return UNIAPP_TAG_MAP[uniTag] || 'div'
})

const textContent = computed(() => {
  const d = props.node.data
  if (d?.text !== undefined && d?.text !== '') return String(d.text)
  return undefined
})

/** 图片的 object-fit 样式，根据 mode 映射 */
const imgStyle = computed(() => {
  const mode = props.node.data?.mode as string | undefined
  if (!mode) return { width: '100%', height: 'auto' }
  const modeMap: Record<string, Record<string, string>> = {
    scaleToFill: { width: '100%', height: '100%', objectFit: 'fill' },
    aspectFit: { width: '100%', height: '100%', objectFit: 'contain' },
    aspectFill: { width: '100%', height: '100%', objectFit: 'cover' },
    widthFix: { width: '100%', height: 'auto' },
    heightFix: { width: 'auto', height: '100%' },
    top: { width: '100%', height: '100%', objectFit: 'none', objectPosition: 'top' },
    bottom: { width: '100%', height: '100%', objectFit: 'none', objectPosition: 'bottom' },
    center: { width: '100%', height: '100%', objectFit: 'none', objectPosition: 'center' },
    left: { width: '100%', height: '100%', objectFit: 'none', objectPosition: 'left' },
    right: { width: '100%', height: '100%', objectFit: 'none', objectPosition: 'right' },
  }
  return modeMap[mode] || { width: '100%', height: 'auto' }
})
</script>

<style scoped>
.node-render {
  width: 100%;
  box-sizing: border-box;
}

.preview-img {
  display: block;
  max-width: 100%;
}

.img-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60px;
  background: #f5f5f5;
  border: 1px dashed #ddd;
  border-radius: 4px;
  color: #bbb;
  font-size: 13px;
  gap: 4px;
}

.preview-input {
  width: 100%;
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  background: #fafafa;
  box-sizing: border-box;
}

.preview-button {
  padding: 7px 16px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: default;
  background: #1890ff;
  color: #fff;
}

.preview-button.btn-default {
  background: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.preview-button.btn-warn {
  background: #ff4d4f;
}

.preview-container-node {
  display: block;
  min-height: 20px;
  padding: 4px;
  color: #666;
  font-size: 12px;
}
</style>
