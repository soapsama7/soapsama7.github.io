<script setup>
import { computed, nextTick, ref, shallowRef } from 'vue'
import PhotoViewer from '../components/PhotoViewer.vue'
import PrintPage from '../components/PrintPage.vue'
import { collectAlbums } from '../utils/albums'

const {section} = defineProps({section:Object})
const emit = defineEmits(['section-title'])
const albums = collectAlbums()
const album = shallowRef(null)
const items = computed(() => album.value?.items || [])
const number = n => String(n).padStart(2,'0')
const size = 5
const pageSize = 4
const back = ref(null)
const covers = ref(null)
const sheet = ref(null)
const print = ref(null)
const selected = ref(null)
const turning = ref(false)
let origin

function fanOut(reverse) {
  if (!origin || !sheet.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const cards = Array.from(sheet.value.children)
  const frames = cards.map((card,i) => {
    const box = card.getBoundingClientRect()
    const dx = origin.left - box.left + (origin.width - box.width)/2
    const dy = origin.top - box.top + (origin.height - box.height)/2
    return {transform:`translate(${dx}px,${dy}px) rotate(${[-2,4,-6,2,-3][i]}deg) scale(${origin.width/box.width},${origin.height/box.height})`, opacity:i ? 0.25 : 1}
  })
  return Promise.allSettled(cards.map((card,i) => {
    const poses = [frames[i], {transform:'none',opacity:1}]
    return card.animate(reverse ? poses.reverse() : poses, {
      duration:reverse ? 280 : 420, delay:(reverse ? cards.length-1-i : i)*32,
      easing:'cubic-bezier(.22,.75,.25,1)',fill:reverse ? 'both' : 'backwards'
    }).finished
  }))
}
async function enter(book, event) {
  if (turning.value) return
  const previous = album.value
  turning.value = true
  try {
    if (book) origin = event.currentTarget.querySelector('.stack').getBoundingClientRect()
    else await fanOut(true)
    album.value = book
    emit('section-title',book?.title || '')
    await nextTick()
    if (book) {
      back.value?.focus({preventScroll:true})
      await fanOut(false)
    } else {
      covers.value?.querySelectorAll('button')[albums.indexOf(previous) % pageSize]?.focus({preventScroll:true})
    }
  } finally {
    turning.value = false
  }
}
function thumbnail(index) {
  return sheet.value?.querySelector('[data-photo="'+index+'"]')
}
function show(index) {
  if (!turning.value) selected.value = index
}
async function restoreFocus(index) {
  selected.value = null
  await nextTick()
  thumbnail(index)?.focus({preventScroll:true})
}
function details(book) {
  return [book.date,book.location,book.items.length + ' 张'].filter(Boolean).join(' · ')
}
</script>
<template>
  <PrintPage ref="print" :key="album?.id" :section-path="album ? section.path + '/' + album.id : section.path"
    :title="section.title" subtitle="写真の記録"
    :total="album ? Math.ceil(items.length/size) : Math.ceil(albums.length/pageSize)">
    <template #tools>
      <div class="album-info">
        <p class="album-name">{{ album?.title || '全部相册' }}
          <small v-if="album">{{details(album)}}</small>
          <small v-else>共 {{albums.length}} 册</small>
        </p>
        <button v-if="album" ref="back" class="print-action" @click="enter(null)">← 全部相册</button>
      </div>
    </template>
    <template #default="{page}">
      <div v-if="!album && albums.length" class="books" ref="covers">
        <button v-for="book in albums.slice((page-1)*pageSize,page*pageSize)" :key="book.id" @click="enter(book,$event)">
          <span class="stack">
            <img v-for="photo in book.items.slice(0,book.items.length > 9 ? 4 : 3).reverse()" :key="photo.src" :src="photo.src" alt="" decoding="async">
          </span>
          <span class="caption">{{book.title}}<small>{{book.items.length}} 张</small></span>
          <span v-if="book.description || book.date || book.location" class="description">{{[book.date,book.location,book.description].filter(Boolean).join(' · ')}}</span>
        </button>
      </div>
      <div v-else-if="items.length" class="contact-sheet" ref="sheet" :inert="turning">
        <button v-for="(item,i) in items.slice((page-1)*size,page*size)" :key="item.src" :data-photo="(page-1)*size+i" :style="{'--order':i}"
          :aria-label="'查看' + item.title" @click="show((page-1)*size+i)">
          <img :src="item.src" alt="" decoding="async">
          <b aria-hidden="true">{{number((page-1)*size+i+1)}}</b>
        </button>
      </div>
      <p v-else class="print-empty">相册里还没有照片。</p>
    </template>
  </PrintPage>
  <PhotoViewer v-if="selected !== null" :items="items" :initial="selected" :thumbnail="thumbnail"
    @change="index => print.goToPage(Math.floor(index / size) + 1)" @close="restoreFocus"/>
</template>
<style scoped>
.books {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4vh 4vw;padding:12px 1vw;align-items:start}
.books button {padding:0;text-align:left;min-width:0}
.books button:only-child {grid-column:1/-1;justify-self:center;width:min(78%,340px)}
.stack {display:block;position:relative;height:clamp(138px,32dvh,335px);margin:0 4% 22px;transform:rotate(-2deg)}
.books:has(button:nth-child(3)) .stack {height:clamp(96px,17vh,190px);margin-bottom:14px}
.books button:nth-child(even) .stack {transform:rotate(2deg)}
.books button:nth-child(3) .stack {transform:rotate(1deg)}
.books button:nth-child(4) .stack {transform:rotate(-3deg)}
.books button:only-child .stack {height:clamp(185px,38dvh,380px)}
.stack img:nth-last-child(4) {transform:translateY(-5px) rotate(1deg)}
.stack img {position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:cover;
  padding:clamp(4px,.5vw,8px);background:repeating-linear-gradient(125deg,#fffdf3,#faf6ea 1px,#fffdf3 3px);box-shadow:0 3px 10px #16241225;transform-origin:50% 85%}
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
  .album-info {grid-row:1/3;text-align:right;overflow-wrap:anywhere}
  .album-info .print-action {display:inline-block}
  .album-info .album-name {margin:4px 0;font-size:16px;text-align:right}
  .contact-sheet {height:clamp(210px,min(47dvh,100dvh - 368px),440px);grid-template-columns:1.75fr 1fr 1fr}
}
@media(max-height:520px) and (min-width:580px) {
  .contact-sheet {height:clamp(120px,100dvh - 232px,230px);padding-block:6px}
  .album-info .album-name {margin:6px 0}
  .stack {height:min(32dvh,24vw);margin-bottom:14px}
}
@media(prefers-reduced-motion:no-preference) {
  .contact-sheet button {animation:leaf-in .34s ease-out calc(var(--order)*45ms) backwards}
  @keyframes leaf-in {from {opacity:0;translate:0 12px}}
}
</style>
