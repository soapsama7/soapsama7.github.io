<script setup>
import { computed, inject, reactive } from 'vue'
import { useRoute } from 'vue-router'
import PrintPage from '../components/PrintPage.vue'
import ArticleIndex from '../components/ArticleIndex.vue'
import { getVolume, isArchived } from '../../data/volumes'
import { published, postsOf, matchesText } from '../utils/posts'

const route = useRoute()
const home = inject('homeFlow', null)
const folders = [...new Set(published.flatMap(p => [p.volume,...p.also]))].filter(dir => !isArchived(dir))
const category = route.params.volume || route.query.volume
const filters = reactive(home?.get('articleFilters') || {
  folder:folders.includes(category) ? category : '',
  query:'',
  tag: String(route.query.tag || ''),
  year:''
})
home?.set('articleFilters',filters)
const tags = [...new Set(published.flatMap(p => p.tags))]
const years = [...new Set(published.map(p => p.date.slice(0,4)).filter(Boolean))].sort().reverse()
const list = computed(() => (filters.folder ? postsOf(filters.folder) : published).filter(p =>
  (!filters.tag || p.tags.includes(filters.tag)) &&
  p.date.startsWith(filters.year) && matchesText(p,filters.query)))
function reset(folder = '') {
  Object.assign(filters,{folder,query:'',tag:'',year:''})
}
</script>

<template>
  <PrintPage section-path="/shelf" title="文集" subtitle="文章の記録"
    :reset-key="JSON.stringify(filters)" :total="Math.ceil(list.length/5)">
    <template #tools>
      <nav v-if="folders.length" class="print-tools" aria-label="文章分类">
        <button :aria-pressed="!filters.folder" @click="reset()">全部 <small>{{published.length}}</small></button>
        <button v-for="dir in folders" :key="dir" :aria-pressed="filters.folder===dir" @click="reset(dir)">
          {{getVolume(dir)?.title || dir}} <small>{{postsOf(dir).length}}</small>
        </button>
      </nav>
      <p v-else class="print-aside">读书、散步，以及代码里卡住过的地方。</p>
      <RouterLink to="/archive" class="print-action">归档　↗</RouterLink>
    </template>
    <template #default="{page}">
      <div v-if="published.length" class="search">
        <input type="search" v-model="filters.query" placeholder="搜索标题、标签或正文" aria-label="搜索文集">
        <select v-if="years.length>1" v-model="filters.year" aria-label="按年份筛选">
          <option value="">全部年份</option>
          <option v-for="year in years" :key="year">{{year}}</option>
        </select>
        <select v-if="tags.length" v-model="filters.tag" aria-label="按标签筛选">
          <option value="">全部标签</option>
          <option v-for="tag in tags" :key="tag">{{tag}}</option>
        </select>
      </div>
      <div class="print-caption" aria-live="polite">
        {{getVolume(filters.folder)?.title || filters.folder || '全部文章'}}<small>共 {{list.length}} 篇</small>
      </div>
      <ArticleIndex v-if="list.length" :list="list" :page="page"/>
      <button v-else-if="published.length" class="print-empty" @click="reset()">没有找到文章，清除筛选 ↺</button>
      <div v-else class="blank">
        <svg viewBox="0 0 280 90" aria-hidden="true">
          <path d="M12 62 68 35 125 54 167 16 220 48 268 34" stroke="currentColor" stroke-dasharray="3 5" fill="none"/>
          <g fill="currentColor"><circle cx="12" cy="62" r="3"/><circle cx="68" cy="35" r="4"/><circle cx="125" cy="54" r="3"/><circle cx="220" cy="48" r="4"/><circle cx="268" cy="34" r="3"/></g>
          <path fill="var(--rose)" d="M167 2Q168 15 180 16Q168 17 167 30Q166 17 154 16Q166 15 167 2"/>
        </svg>
        <p>第一篇，还在路上。</p>
      </div>
    </template>
  </PrintPage>
</template>

<style scoped>
.print-tools button {padding:5px 0;letter-spacing:.1em}
.print-tools [aria-pressed=true] {border-bottom:2px solid var(--rose)}
.search {display:flex;flex-wrap:wrap;gap:10px;margin-bottom:24px}
.search input,.search select {padding:8px 0;border:0;border-bottom:1px solid var(--rule);background:var(--poster-paper);color:inherit;font:inherit;min-width:0}
.search input {flex:1 1 12em}
.search input::placeholder {color:var(--mint)}
.search select {max-width:40%}
.blank {text-align:center;padding:clamp(28px,6vh,70px) 0;border-bottom:1px solid var(--rule);letter-spacing:.2em}
.blank svg {width:min(70%,280px);color:var(--mint)}
</style>
