<script setup>
import { nextTick, ref } from 'vue'
import PrintPage from '../components/PrintPage.vue'
import { asset } from '../../data/cover'

const {section} = defineProps({section:Object})
const photos = import.meta.glob(['../../data/photos/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', '!../../data/photos/maimai/**'], {
  eager: true, import: 'default'
})
// 私人相册只用于本地预览。
const preview = import.meta.env.DEV && section.path === '/gallery'
  ? import.meta.glob('@preview/*.jpg', { eager:true, import:'default' }) : {}
const local = Object.keys(preview).length > 0
const album = local ? '舞萌手记' : section.desc
const number = n => String(n).padStart(2,'0')
const size = 5
const items = Object.entries(local ? preview : photos)
  .filter(([path]) => local || path.split('/').at(-2) === section.album)
  .sort(([a],[b]) => Number(b.endsWith('/cover.jpg')) - Number(a.endsWith('/cover.jpg')) || a.localeCompare(b))
  .map(([,src],i) => ({src, title:album + ' · ' + number(i+1)}))
if (!local) items.push(...(section.items || []))
const demo = !items.length && !!section.examples?.length
if(demo) items.push(...section.examples)
const src = item => item.src || asset(item.image)
const dialog = ref(null)
const selected = ref(0)
async function show(index) {
  selected.value = index
  await nextTick()
  dialog.value.showModal()
}
function move(delta) {
  selected.value = (selected.value + delta + items.length) % items.length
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
  <PrintPage :section-path="section.path" :title="section.title" subtitle="写真の記録" :total="Math.ceil(items.length/size)">
    <template #tools>
      <p class="album-name">{{ album }}<small>{{demo ? '示例插画 · ' : ''}}{{items.length}} 张</small></p>
    </template>
    <template #default="{page}">
      <div v-if="items.length" class="contact-sheet">
        <button v-for="(item,i) in items.slice((page-1)*size,page*size)" :key="src(item)"
          :aria-label="'查看' + item.title" @click="show((page-1)*size+i)">
          <img :src="src(item)" alt="" decoding="async">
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
    <img :src="src(items[selected])" :alt="items[selected].title">
    <div>
      <button aria-label="上一张" @click="move(-1)" :disabled="items.length===1">←</button>
      <span aria-live="polite">{{items[selected].title}}　{{selected+1}} / {{items.length}}</span>
      <button aria-label="下一张" @click="move(1)" :disabled="items.length===1">→</button>
    </div>
  </dialog>
</template>
<style scoped>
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
  .album-name {float:right;font-size:16px;text-align:right}
  .contact-sheet {height:clamp(265px,47dvh,440px);grid-template-columns:1.75fr 1fr 1fr}
}
dialog {color:var(--poster-type);background:transparent;border:0;padding:0;max-width:94vw;touch-action:pan-y pinch-zoom}
dialog::backdrop {background:color-mix(in srgb,var(--poster-paper) 95%,transparent)}
dialog img {display:block;max-width:94vw;max-height:78dvh;margin:auto}
dialog div {display:flex;align-items:center;justify-content:space-between;text-align:center}
dialog button {font-size:24px;padding:12px 18px}
.close {position:fixed;right:2%;top:2%;background:var(--poster-paper)}
</style>
