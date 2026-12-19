<script setup>
import { ref, nextTick } from 'vue'
import Folio from '../components/Folio.vue'
import PageShell from '../components/PageShell.vue'
import { neighbourOf } from '../../data/structure'
import { asset } from '../../data/cover'

const { section } = defineProps({ section: Object })
const pages = import.meta.glob('../../data/pages/*.md', { eager: true, import: 'default' })
const dialog = ref(null)
const selected = ref(null)
// Images in data/photos/<album>/ are grouped by directory, independently of the site archive.
const photos = import.meta.glob('../../data/photos/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true, import: 'default'
})
const extra = Object.entries(photos)
  .filter(([path]) => section.album && path.split('/').at(-2) === section.album)
  .map(([path, src]) => ({src, title:path.split('/').pop().replace(/\.[^.]+$/, '')}))
const items = [...extra,...(section.items || [])]
const imageUrl = item => item.src || asset(item.image)
const gallery = section.type === 'gallery'
const perPage = gallery ? 3 : 2
async function show(item) {
  selected.value = item
  await nextTick()
  dialog.value.showModal()
}
</script>

<template>
  <Folio v-if="gallery || section.type==='links'" :label="section.title" :total="Math.max(1,Math.ceil(items.length/perPage))">
    <template #left="{page}">
      <h1 class="folio-title">{{section.title}} <small>{{section.desc}}</small></h1>
      <template v-if="gallery">
        <button class="snapshot hero-photo" v-for="item in items.slice((page-1)*3,(page-1)*3+1)" :key="imageUrl(item)" @click="show(item)">
          <img :src="imageUrl(item)" alt="">
          <span>{{item.title}} <time>{{item.date}}</time></span>
        </button>
        <dialog ref="dialog" @click="dialog.close()" aria-label="大图">
          <button aria-label="关闭大图">×</button>
          <img v-if="selected" :src="imageUrl(selected)" :alt="selected.title">
        </dialog>
      </template>
      <img v-else class="envelope" :src="asset('journal/envelope.webp')" alt="">
    </template>
    <template #right="{page}">
      <div v-if="gallery && items.length > (page-1)*3+1" class="scraps">
        <img class="pressed" :src="asset('cover/flower.webp')" alt="">
        <button class="snapshot" v-for="item in items.slice((page-1)*3+1,page*3)" :key="imageUrl(item)" @click="show(item)">
          <img :src="imageUrl(item)" alt="">
          <span>{{item.title}} <time>{{item.date}}</time></span>
        </button>
      </div>
      <img v-else-if="gallery" class="index-art" :src="asset('cover/train.webp')" alt="">
      <div v-else class="mail">
        <a v-for="item in items.slice((page-1)*2,page*2)" :key="item.url" class="postcard"
           :href="item.url" target="_blank" rel="noopener noreferrer">
          <img :src="asset(item.avatar || 'journal/stamp.webp')" alt="">
          <small>POST CARD　·　{{item.date || '航空便'}}</small>
          <strong>{{item.title}} ↗</strong>
          <span>{{item.desc}}</span>
        </a>
      </div>
      <p v-if="!items.length" class="pen">这一页暂时留白。</p>
    </template>
  </Folio>
  <PageShell v-else :chapter="section.title" :title="section.title" :lead="section.desc" v-bind="neighbourOf(section.path)">
    <article v-if="pages['../../data/pages/' + section.file]" class="prose"
      v-html="pages['../../data/pages/' + section.file].html"/>
    <p v-else>这一页暂时没有内容。</p>
  </PageShell>
</template>
