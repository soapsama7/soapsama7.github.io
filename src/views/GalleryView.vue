<script setup>
import { nextTick, ref } from 'vue'
import PrintPage from '../components/PrintPage.vue'
import { asset } from '../../data/cover'

const {section} = defineProps({section:Object})
const photos = import.meta.glob('../../data/photos/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true, import: 'default'
})
const items = Object.entries(photos)
  .filter(([path]) => section.album && path.split('/').at(-2) === section.album)
  .map(([path,src]) => ({src, title:path.split('/').pop().replace(/\.[^.]+$/, '')}))
items.push(...(section.items || []))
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
</script>
<template>
  <PrintPage :section-path="section.path" :title="section.title" subtitle="写真の記録" :total="Math.ceil(items.length/4)">
    <template #tools>
      <p class="print-aside">{{demo ? '示例插画' : section.desc}}　／　{{items.length}} 张</p>
    </template>
    <template #default="{page}">
      <div v-if="items.length" class="contact-sheet">
        <button v-for="(item,i) in items.slice((page-1)*4,page*4)" :key="src(item)"
          @click="show((page-1)*4+i)">
          <span><img :src="src(item)" alt=""></span>
          <b>{{String((page-1)*4+i+1).padStart(2,'0')}}</b>{{item.title}} <time>{{item.date}}</time>
        </button>
      </div>
      <p v-else class="print-empty">相册里还没有照片。</p>
    </template>
  </PrintPage>
  <dialog v-if="items.length" ref="dialog" aria-label="相册大图"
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
.contact-sheet {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 26px}
.contact-sheet button {text-align:left;padding:0;line-height:1.7;overflow-wrap:anywhere}
.contact-sheet span {display:block;overflow:hidden;margin-bottom:8px}
.contact-sheet img {width:100%;aspect-ratio:1.65;display:block;object-fit:cover}
.contact-sheet b,time {font:italic 14px Georgia,serif;color:var(--mint);margin-right:12px}
@media(prefers-reduced-motion:no-preference){
  .contact-sheet img {transition:transform .5s}
  .contact-sheet button:hover img {transform:scale(1.05)}
}
dialog {color:#fff2cc;background:transparent;border:0;padding:0;max-width:94vw}
dialog::backdrop {background:#101d33f5}
dialog img {display:block;max-width:94vw;max-height:78dvh;margin:auto}
dialog div {display:flex;align-items:center;justify-content:space-between;text-align:center}
dialog button {font-size:24px;padding:12px 18px}
.close {position:fixed;right:2%;top:2%;background:#233858}
@media(max-width:570px) {.contact-sheet {grid-template-columns:1fr}}
</style>
