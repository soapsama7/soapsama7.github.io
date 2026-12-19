<script setup>
import { onMounted, onUnmounted } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { direction } from './nav'

import Player from './components/Player.vue'
import { cover, asset } from '../data/cover'
import { contents } from '../data/structure'
const tabs = contents.filter(item => item.tab)
const router = useRouter()

// 「上一页 / 下一页是谁」只由 order.js 回答，键盘和页脚按钮问的是同一个函数。
// 这里用动态引入：order.js 依赖全部文章，静态引入会让封面页背下十几万字正文。
// 真要按方向键了才去取，模块第一次下载后就被缓存，之后没有额外开销。
async function onKeydown (e) {
  if (document.querySelector("dialog[open]") || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.isContentEditable) return
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return

  const { nextOf, prevOf } = await import('./order')
  const route = router.currentRoute.value
  const target = e.key === 'ArrowRight' ? nextOf(route) : prevOf(route)
  if (target) router.push(target)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="stage">
    <img class="room" :src="asset(cover.background)" :style="{objectPosition: cover.position, '--mobile-position': cover.mobilePosition || cover.position}" alt="">
    <div class="dim" :style="{opacity:cover.shade}"/>
    <Player/>
    <main class="journal" :class="{ reading: $route.path !== '/' }">
      <div class="keepsake" aria-hidden="true">
        <img :src="asset(cover.photo)" alt="">
        <span>乗車券　✧<br>東京 → 横浜</span>
      </div>
      <img class="paper" :src="asset(cover.paper)" :style="{opacity:cover.opacity}" alt="">
      <nav class="bookmarks" aria-label="书签">
        <RouterLink v-for="item in tabs" :key="item.path" :to="item.path"
          :style="{backgroundColor:item.tab}">{{item.title}}</RouterLink>
      </nav>
      <RouterView v-slot="{ Component, route }">
        <Transition :name="'turn-' + direction">
          <component :is="Component" :key="route.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>
