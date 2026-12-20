<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import './nav'
import { theme } from './themes'

import Player from './components/Player.vue'
import { cover, asset } from '../data/cover'
import { contents } from '../data/structure'
const tabs = contents.filter(item => item.tab)
const router = useRouter()
const readingArticle = computed(() => router.currentRoute.value.name === 'article')

const poster = computed(() => router.currentRoute.value.name !== 'cover' || cover.layout === 'poster')

// 双页内部的翻页由 Folio 处理。
async function onKeydown (e) {
  if (document.querySelector("dialog[open]") || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.isContentEditable) return
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return

  if (router.currentRoute.value.meta.folio || (poster.value && !readingArticle.value)) return
  const { nextOf, prevOf } = await import('./order')
  const route = router.currentRoute.value
  const target = e.key === 'ArrowRight' ? nextOf(route) : prevOf(route)
  if (target) router.push(target)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div :class="readingArticle ? 'reader-root' : 'stage'" :style="readingArticle ? null : theme.style">
    <Player :compact="readingArticle" :poster="poster && !readingArticle"/>
    <RouterView v-if="readingArticle || poster" :key="$route.path"/>
    <template v-else>
      <img class="room" :src="asset(cover.background)" :style="{objectPosition: cover.position, '--mobile-position': cover.mobilePosition || cover.position}" alt="">
      <div class="dim" :style="{opacity:cover.shade}"/>
      <main class="journal" >
        <div class="keepsake" aria-hidden="true">
          <img :src="asset(cover.photo)" alt="">
          <span>乗車券　✧<br>東京 → 横浜</span>
        </div>
        <img class="paper" :src="asset(cover.paper)" :style="{opacity:cover.opacity}" alt="">
        <nav class="bookmarks" aria-label="书签">
          <RouterLink v-for="item in tabs" :key="item.path" :to="item.path"
            :style="{backgroundColor:item.tab}">{{item.title}}</RouterLink>
        </nav>
        <RouterView/>
      </main>
    </template>
  </div>
</template>
