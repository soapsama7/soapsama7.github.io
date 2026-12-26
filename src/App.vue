<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { theme } from './themes'
import Player from './components/Player.vue'

const route = useRoute()
const readingArticle = computed(() => route.name === 'article')
const viewKey = computed(() => readingArticle.value ? route.path : route.fullPath)
</script>

<template>
  <div :class="readingArticle ? 'reader-root' : 'stage'" :style="readingArticle ? null : theme.style">
    <Player :compact="readingArticle"/>
    <RouterView :key="viewKey"/>
  </div>
</template>
