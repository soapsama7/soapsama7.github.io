<script setup>
import { shallowRef } from 'vue'
import PrintPage from '../components/PrintPage.vue'
import PhotoViewer from '../components/PhotoViewer.vue'
import { entries } from '../utils/daily'

defineProps({section:Object})
const preview = import.meta.env.DEV && !entries.length
const feed = preview ? [
  {stamp:'2026-04-16T18:42', text:'今天绕了点远路回家。\n走到桥上，正好赶上天边最后一点粉色。', images:[{src:'./images/backgrounds/background.jpg'}]},
  {stamp:'2026-04-13T09:06', text:'耳机里刚好放到喜欢的前奏，决定多坐一站。', images:[]}
] : entries
const viewer = shallowRef(null)
function open(event, images, index) {
  const buttons = event.currentTarget.parentElement.children
  viewer.value = {items:images, initial:index, thumbnail:i => buttons[i]?.firstElementChild}
}
</script>

<template>
  <PrintPage :section-path="section.path" :title="section.title" subtitle="日々のこと"
    :total="Math.ceil(feed.length/3)">
    <template v-if="preview" #tools><p class="print-aside">本地示例 · 不会发布</p></template>
    <template #default="{page}">
      <article v-for="entry in feed.slice((page-1)*3,page*3)" :key="entry.stamp" class="moment">
        <time :datetime="entry.stamp">
          <small>{{ entry.stamp.slice(0,4) }}</small>
          {{ entry.stamp.slice(5,10).replace('-', '.') }}
          <small>{{ entry.stamp.slice(11,16) }}</small>
        </time>
        <div>
          <p>{{ entry.text }}</p>
          <div v-if="entry.images.length" class="shots" :class="{single:entry.images.length===1}">
            <button v-for="(image,i) in entry.images" :key="i" :aria-label="'放大第 '+(i+1)+' 张照片'"
              @click="open($event,entry.images,i)">
              <img :src="image.src" alt="" loading="lazy" decoding="async">
            </button>
          </div>
        </div>
      </article>
      <p v-if="!feed.length" class="print-empty">还没有写下第一条日常。</p>
    </template>
  </PrintPage>
  <PhotoViewer v-if="viewer" v-bind="viewer" @close="viewer=null"/>
</template>

<style scoped>
.moment {display:grid;grid-template-columns:4.6em minmax(0,1fr);gap:1.6em;padding:1.4em 0;border-bottom:1px solid var(--rule)}
.moment:first-child {border-top:1px solid var(--cream)}
time {font:italic 25px/1.45 Georgia,serif;color:var(--mint);text-align:right}
time small {display:block;font:13px/1.6 Georgia,serif;letter-spacing:.1em}
p {margin:0;line-height:1.9;white-space:pre-wrap;overflow-wrap:anywhere}
.shots {display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px;max-width:340px}
.shots.single {grid-template-columns:1fr;max-width:260px}
.shots button {padding:0;overflow:hidden;border-radius:4px;cursor:zoom-in;aspect-ratio:1}
.single button {aspect-ratio:16/9}
img {display:block;width:100%;height:100%;object-fit:cover}
@media(max-width:579px){
  .moment {grid-template-columns:3.4em minmax(0,1fr);gap:1em;padding:1em 0}
  time {font-size:19px}
  time small {font-size:11px}
}
</style>
