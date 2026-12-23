<script setup>
import { computed, nextTick, ref, shallowRef } from 'vue'
import PrintPage from '../components/PrintPage.vue'
import { collectAlbums } from '../albums'

const {section} = defineProps({section:Object})
const albums = collectAlbums(section)
const album = shallowRef(null)
const items = computed(() => album.value?.items || [])
const number = n => String(n).padStart(2,'0')
const size = 5
const pageSize = 4
const back = ref(null)
const covers = ref(null)
async function enter(book) {
  const previous = album.value
  selected.value = 0
  album.value = book
  await nextTick()
  if (book) back.value?.focus({preventScroll:true})
  else covers.value?.querySelectorAll('button')[albums.indexOf(previous) % pageSize]?.focus({preventScroll:true})
}
const dialog = ref(null)
const selected = ref(0)
async function show(index) {
  selected.value = index
  await nextTick()
  dialog.value.showModal()
}
function move(delta) {
  selected.value = (selected.value + delta + items.value.length) % items.value.length
}
let start
function swipe(event) {
  if (!start) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(end.clientY - start.clientY)) move(dx < 0 ? 1 : -1)
  start = null
}
</script>
<template>
  <PrintPage :key="album?.id" :section-path="album ? section.path + '/' + album.id : section.path"
    :title="section.title" subtitle="写真の記録"
    :total="album ? Math.ceil(items.length/size) : Math.ceil(albums.length/pageSize)">
    <template #tools>
      <div class="album-info">
        <p class="album-name">{{ album?.title || '全部相册' }}
          <small v-if="album">{{album.date ? album.date + ' · ' : ''}}{{items.length}} 张</small>
          <small v-else>共 {{albums.length}} 册</small>
        </p>
        <button v-if="album" ref="back" class="print-action" @click="enter(null)">← 全部相册</button>
      </div>
    </template>
    <template #default="{page}">
      <div v-if="!album && albums.length" class="books" ref="covers">
        <button v-for="book in albums.slice((page-1)*pageSize,page*pageSize)" :key="book.id" @click="enter(book)">
          <span class="stack">
            <img v-for="photo in book.items.slice(0,3).reverse()" :key="photo.src" :src="photo.src" alt="" decoding="async">
          </span>
          <span class="caption">{{book.title}}<small>{{book.example ? '示例 · ' : ''}}{{book.items.length}} 张</small></span>
          <span v-if="book.description || book.date" class="description">{{[book.date,book.description].filter(Boolean).join(' · ')}}</span>
        </button>
      </div>
      <div v-else-if="items.length" class="contact-sheet">
        <button v-for="(item,i) in items.slice((page-1)*size,page*size)" :key="item.src"
          :aria-label="'查看' + item.title" @click="show((page-1)*size+i)">
          <img :src="item.src" alt="" decoding="async">
          <b aria-hidden="true">{{number((page-1)*size+i+1)}}</b>
        </button>
      </div>
      <p v-else class="print-empty">相册里还没有照片。</p>
    </template>
  </PrintPage>
  <dialog v-if="items.length" ref="dialog" aria-label="相册大图"
    @touchstart="start = $event.touches.length === 1 ? $event.touches[0] : null"
    @touchend="swipe" @touchcancel="start = null"
    @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)" @click.self="dialog.close()">
    <button class="close" aria-label="关闭大图" @click="dialog.close()">×</button>
    <img :src="items[selected].src" :alt="items[selected].title">
    <div>
      <button aria-label="上一张" @click="move(-1)" :disabled="items.length===1">←</button>
      <span aria-live="polite">{{items[selected].title}}　{{selected+1}} / {{items.length}}</span>
      <button aria-label="下一张" @click="move(1)" :disabled="items.length===1">→</button>
    </div>
  </dialog>
</template>
<style scoped>
.books {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4vh 4vw;padding:12px 1vw;align-items:start}
.books button {padding:0;text-align:left;min-width:0}
.books button:only-child {grid-column:1/-1;justify-self:center;width:min(78%,340px)}
.stack {display:block;position:relative;height:clamp(138px,32dvh,335px);margin:0 4% 22px;transform:rotate(-2deg)}
.books:has(button:nth-child(3)) .stack {height:clamp(96px,17vh,190px);margin-bottom:14px}
.books button:nth-child(even) .stack {transform:rotate(2deg)}
.stack img {position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;
  border:clamp(4px,.5vw,8px) solid #fffdf3;box-shadow:0 3px 10px #16241225;transform-origin:50% 85%}
.stack img:nth-last-child(2) {transform:rotate(5deg)}
.stack img:nth-last-child(3) {transform:rotate(-5deg)}
.caption {display:flex;align-items:baseline;justify-content:space-between;gap:6px;letter-spacing:.1em;font-size:clamp(16px,1.35vw,21px);overflow-wrap:anywhere}
.caption small,.description {font-size:13px;letter-spacing:.04em;color:var(--mint)}
.caption small {white-space:nowrap}
.description {display:block;margin-top:7px;line-height:1.6;overflow-wrap:anywhere}
@media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .stack img {transition:transform .35s ease}
  .books button:is(:hover,:focus-visible) img:nth-last-child(2) {transform:rotate(11deg)}
  .books button:is(:hover,:focus-visible) img:nth-last-child(3) {transform:rotate(-10deg)}
  .books button:is(:hover,:focus-visible) img:last-child {transform:translateY(-5px)}
}
@media(max-width:850px) {
  .stack {height:min(26dvh,28vw)}
  .caption {display:grid}
  .caption small,.description {font-size:12px}
}
@media(max-width:579px) {
  .stack {height:min(25dvh,48vw)}
  .books {padding-top:32px}
}

.album-name {letter-spacing:.16em;margin:18px 0;font-size:18px}
.album-name small {display:block;color:var(--mint);margin-top:10px;font-size:13px}
.contact-sheet {
  display:grid;grid-template-columns:1.55fr 1fr 1fr;grid-template-rows:repeat(2,minmax(0,1fr));
  gap:clamp(7px,1vw,16px);height:clamp(230px,min(33vw,54dvh),490px);
  padding-block:12px;border-block:1px solid var(--rule)
}
.contact-sheet button {min-width:0;position:relative;overflow:hidden;padding:0;background:var(--rule)}
.contact-sheet button:first-child {grid-row:span 2}
.contact-sheet button:only-child {grid-column:1/-1}
.contact-sheet button:nth-child(2):last-child {grid-area:1/2/3/4}
.contact-sheet button:nth-child(2):nth-last-child(2),.contact-sheet button:nth-child(3):last-child {grid-row:span 2}
.contact-sheet button:nth-child(4):last-child {grid-column:span 2}
.contact-sheet img {display:block;width:100%;height:100%;object-fit:cover}
.contact-sheet b {position:absolute;bottom:0;left:0;background:var(--poster-paper);color:var(--cream);font:italic 14px Georgia;padding:4px 9px 2px 6px}
@media(prefers-reduced-motion:no-preference) {
  .contact-sheet img {transition:transform .45s}
  .contact-sheet button:is(:hover,:focus-visible) img {transform:scale(1.045)}
}
@media(max-width:579px) {
  .album-info {float:right;text-align:right}
  .album-info .album-name {margin:4px 0;font-size:16px;text-align:right}
  .contact-sheet {height:clamp(265px,47dvh,440px);grid-template-columns:1.75fr 1fr 1fr}
}
dialog {color:var(--poster-type);background:transparent;border:0;padding:0;max-width:94vw;touch-action:pan-y pinch-zoom}
dialog::backdrop {background:color-mix(in srgb,var(--poster-paper) 95%,transparent)}
dialog img {display:block;max-width:94vw;max-height:78dvh;margin:auto}
dialog div {display:flex;align-items:center;justify-content:space-between;text-align:center}
dialog button {font-size:24px;padding:12px 18px}
.close {position:fixed;right:2%;top:2%;background:var(--poster-paper)}
</style>
