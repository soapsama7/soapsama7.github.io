<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { theme } from './composables/themes'
import WindSymbols from './components/WindSymbols.vue'
import Player from './components/Player.vue'
import SiteBackground from './components/SiteBackground.vue'

const route = useRoute()
const readingArticle = computed(() => route.name === 'article')
const viewKey = computed(() => readingArticle.value ? route.path : route.fullPath)
</script>

<template>
  <div :class="readingArticle ? 'reader-root' : 'stage'" :style="readingArticle ? null : theme.style">
    <WindSymbols v-if="!readingArticle"/>
    <SiteBackground v-if="!readingArticle"/>
    <Player :compact="readingArticle"/>
    <RouterView :key="viewKey"/>
  </div>
</template>
