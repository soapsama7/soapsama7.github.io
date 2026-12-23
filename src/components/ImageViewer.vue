<script setup>
import { ref, shallowRef } from 'vue'
import PhotoViewer from './PhotoViewer.vue'

const images = shallowRef([])
const initial = ref(null)
let pictures = []
function open(list, index) {
  pictures = list
  images.value = list.map(img => ({src:img.currentSrc || img.src, title:img.alt}))
  initial.value = index
}
// 切图后仍停留在原文的阅读位置，只向屏幕内的图片收拢。
function thumbnail(index) {
  const img = pictures[index]
  const rect = img.getBoundingClientRect()
  return rect.top < innerHeight && rect.bottom > 0 ? img : null
}
defineExpose({open})
</script>

<template>
  <PhotoViewer v-if="initial !== null" article :items="images" :initial="initial"
    :thumbnail="thumbnail" @close="initial = null"/>
</template>
