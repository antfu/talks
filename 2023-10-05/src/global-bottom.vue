<script setup lang="ts">
/**
 * Properties:
 * - glowSize: number
 * - glowX: number - percent
 * - glowY: number - percent
 * - glowFollow: boolean - follow mouse, false to completely disable
 */
import { useNav } from '@slidev/client'
import { onKeyDown, useEventListener, useIdle, useMouse, whenever } from '@vueuse/core'
import { computed, onMounted, ref, watchEffect } from 'vue'

const { currentSlideRoute } = useNav()

const { x, y } = useMouse()
const { idle } = useIdle(2000)
const pressed = ref(false)
const scaleFactor = computed(() => pressed.value ? 0.4 : 1)
const formatter = computed(() => (currentSlideRoute.value.meta?.slide as any)?.frontmatter || {})
const glowFollow = computed(() => formatter.value.glowFollow)

const container = ref<HTMLDivElement>()

onMounted(() => {
  container.value = document.querySelector('#slide-container')
})

useEventListener('click', (e) => {
  if (!glowFollow.value)
    return
  const path = e.composedPath() as HTMLElement[]
  if (!path.some(el => el.id === 'slide-container'))
    return
  const el = path.find(el => ['A', 'BUTTON', 'IMG', 'VIDEO'].includes(el.tagName?.toUpperCase()))
  if (!el)
    pressed.value = true
})
whenever(idle, () => {
  pressed.value = false
})
onKeyDown('Escape', () => {
  pressed.value = false
})

const mouseX = computed(() => {
  if (!container.value)
    return 0
  return ((x.value - container.value.offsetLeft) / container.value.clientWidth) * 100
})

const mouseY = computed(() => {
  if (!container.value)
    return 0
  return ((y.value - container.value.offsetTop) / container.value.clientHeight) * 100
})

const size = computed(() => 520 * +(formatter.value.glowSize || 1) * scaleFactor.value)
const blur = computed(() => 140 * +(formatter.value.glowSize || 1) * scaleFactor.value)
const followMouse = computed(() => glowFollow.value && pressed.value)
const left = computed(() => (followMouse.value
  ? mouseX.value
  : formatter.value.glowX ?? '80'))
const top = computed(() => (followMouse.value
  ? mouseY.value
  : formatter.value.glowY ?? '30'))

const transitionClass = ref('')
function updateClass() {
  transitionClass.value = followMouse.value ? '' : 'transition-all duration-600 ease-in-out'
}

watchEffect(() => {
  if (!followMouse.value)
    updateClass()
})
</script>

<template>
  <span
    class="background-glow"
    absolute pointer-events-none rounded-full z--1
    bg-gradient-to-r from-hex-cfc859 via-hex-4dbd7f to-hex-4dbdac
    op75 dark:op50
    :class="transitionClass"
    :style="{
      top: `${top}%`,
      left: `${left}%`,
      width: `${size}px`,
      height: `${size}px`,
      transform: 'translate(-50%, -50%) rotate(-45deg)',
      filter: `blur(${blur}px)`,
    }"
    @transitionend="updateClass"
  />
</template>
