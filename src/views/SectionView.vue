<script setup>
import { ref, nextTick } from 'vue'
import PageShell from '../components/PageShell.vue'
import { neighbourOf } from '../../data/structure'
import { asset } from '../../data/cover'

const { section } = defineProps({ section: Object })
const pages = import.meta.glob('../../data/pages/*.md', { eager: true, import: 'default' })
const dialog = ref(null)
const selected = ref(null)
async function show(item) {
  selected.value = item
  await nextTick()
  dialog.value.showModal()
}
</script>

<template>
  <PageShell :chapter="section.title" :title="section.title" :lead="section.desc" v-bind="neighbourOf(section.path)">
    <div v-if="section.type === 'gallery'" class="album">
      <button v-for="item in section.items" :key="item.image" @click="show(item)">
        <img :src="asset(item.image)" alt="" loading="lazy">
        {{ item.title }}
      </button>
      <dialog ref="dialog" @click="dialog.close()" aria-label="大图">
        <button aria-label="关闭大图">×</button>
        <img v-if="selected" :src="asset(selected.image)" :alt="selected.title">
      </dialog>
    </div>
    <div v-else-if="section.type === 'links'">
      <a v-for="item in section.items" :key="item.url" class="entry" :href="item.url"
         target="_blank" rel="noopener noreferrer">
        <span>{{ item.title }}</span><small>{{ item.desc }}</small> ↗
      </a>
    </div>
    <article v-else-if="pages['../../data/pages/' + section.file]" class="prose"
      v-html="pages['../../data/pages/' + section.file].html"/>
    <p v-else>这一页暂时没有内容。</p>
  </PageShell>
</template>

<style scoped>
.album {display:grid; grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:24px}
.album>button {padding:10px;background:#fff9eb;box-shadow:1px 4px 10px #39241333;transition:transform .2s}
.album>button:hover {transform:rotate(-1deg)}
img {width:100%;display:block}
dialog {border:none;padding:0;background:none;max-width:92vw}
dialog img {max-height:85dvh;object-fit:contain}
dialog::backdrop {background:#0e1426d9}
dialog button {position:absolute;right:0;top:0;background:var(--paper);font-size:24px;width:48px}
</style>
