<script setup>
import { computed, inject, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrintPage from '../components/PrintPage.vue'
import ArticleIndex from '../components/ArticleIndex.vue'
import { getVolume, isArchived } from '../../data/volumes'
import { posts, published, postsOf, matchesText } from '../utils/posts'

const route = useRoute()
const home = inject('homeFlow', null)
const router = useRouter()
const directArchive = route.query.archive === '1'
const archive = ref(home?.get('archiveOpen') ?? directArchive)
const compact = ref(home?.get('compactList') ?? false)
function toggleLayout() {
  compact.value = !compact.value
  home?.set('compactList',compact.value)
}
const publicFolders = [...new Set(published.flatMap(p => [p.volume,...p.also]))].filter(dir => !isArchived(dir))
const archivedFolders = [...new Set(posts.filter(p => p.archived).map(p => p.volume))]
const folders = computed(() => archive.value ? archivedFolders : publicFolders)
const source = computed(() => archive.value ? posts : published)

function createFilters(forArchive) {
  const key = forArchive ? 'archiveFilters' : 'articleFilters'
  const initial = forArchive === directArchive
  const category = forArchive ? route.query.archiveVolume : route.params.volume || route.query.volume
  const choices = forArchive ? archivedFolders : publicFolders
  const state = reactive(home?.get(key) || {
    folder:initial && choices.includes(category) ? category : '',
    query:initial ? String(route.query.q || '') : '',
    tag:initial ? String(route.query.tag || '') : '',
    year:''
  })
  home?.set(key,state)
  return state
}
const articles = createFilters(false)
const archives = createFilters(true)
const filters = computed(() => archive.value ? archives : articles)
const filtered = computed(() => Object.values(filters.value).some(Boolean))
const tags = computed(() => [...new Set(source.value.flatMap(p => p.tags))])
const years = computed(() => [...new Set(source.value.map(p => p.date.slice(0,4)).filter(Boolean))].sort().reverse())
const list = computed(() => {
  const { folder, tag, year, query } = filters.value
  return (folder ? postsOf(folder) : source.value).filter(p =>
    (!tag || p.tags.includes(tag)) && p.date.startsWith(year) && matchesText(p,query))
})

function switchList() {
  archive.value = !archive.value
  home?.set('archiveOpen', archive.value)
  if (directArchive && !archive.value) router.replace('/shelf')
}
function reset(folder = '') {
  Object.assign(filters.value,{folder,query:'',tag:'',year:''})
}
</script>

<template>
  <PrintPage :key="archive" :section-path="archive ? '/archive' : '/shelf'"
    :title="archive ? '归档' : '文集'" :subtitle="archive ? '記事の検索' : '文章の記録'"
    :reset-key="JSON.stringify(filters)" :total="Math.ceil(list.length/5)">
    <template #tools>
      <nav v-if="folders.length" class="print-tools" :aria-label="archive ? '归档范围' : '文章分类'">
        <button :aria-pressed="!filters.folder" @click="filters.folder=''">全部 <small>{{source.length}}</small></button>
        <button v-for="dir in folders" :key="dir" :aria-pressed="filters.folder===dir" @click="filters.folder=filters.folder===dir?'':dir">
          {{getVolume(dir)?.title || dir}} <small>{{postsOf(dir).length}}</small>
        </button>
      </nav>
      <p v-else class="print-aside">读书、散步，以及代码里卡住过的地方。</p>
      <button class="print-action" @click="switchList">{{archive ? '← 返回文集' : '归档　→'}}</button>
    </template>
    <template #default="{page}">
      <div v-if="source.length" class="search">
        <label class="query">
          <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" stroke-width="1.5" fill="none" aria-hidden="true">
            <circle cx="8" cy="8" r="6"/><path d="m12.5 12.5 5 5"/>
          </svg>
          <input type="search" v-model="filters.query" placeholder="搜索标题、标签或正文" :aria-label="archive ? '搜索归档' : '搜索文集'">
        </label>
        <select v-if="years.length>1" v-model="filters.year" aria-label="按年份筛选">
          <option value="">全部年份</option>
          <option v-for="year in years" :key="year">{{year}}</option>
        </select>
        <select v-if="tags.length" v-model="filters.tag" aria-label="按标签筛选">
          <option value="">全部标签</option>
          <option v-for="tag in tags" :key="tag">{{tag}}</option>
        </select>
      </div>
      <div v-if="filtered" class="filters">
        <button v-if="filters.folder" @click="filters.folder=''">{{getVolume(filters.folder)?.title || filters.folder}} ×</button>
        <button v-if="filters.tag" @click="filters.tag=''">#{{filters.tag}} ×</button>
        <button v-if="filters.year" @click="filters.year=''">{{filters.year}} ×</button>
        <button v-if="filters.query" @click="filters.query=''">“{{filters.query}}” ×</button>
        <button class="clear" @click="reset()">清除筛选</button>
      </div>
      <div class="print-caption" aria-live="polite">
        {{getVolume(filters.folder)?.title || filters.folder || (archive ? '全部归档' : '全部文章')}}
        <small>共 {{list.length}} 篇</small>
        <button v-if="!archive && list.length" class="layout-switch" @click="toggleLayout"
          :aria-label="compact ? '切换到摘要视图' : '切换到精简视图'">
          <svg viewBox="0 0 20 16" width="17" height="14" fill="none" stroke="currentColor" aria-hidden="true">
            <path :d="compact?'M1 2h7v12H1zM11 3h8M11 8h8M11 13h6':'M1 2h18M1 8h18M1 14h18'"/>
          </svg>{{compact ? '摘要' : '精简'}}
        </button>
      </div>
      <ArticleIndex v-if="list.length" :list="list" :page="page" :archive="archive"
        :compact="compact" :tag="filters.tag" :query="filters.query.trim()" @filter="filters.tag=$event"/>
      <button v-else-if="source.length" class="print-empty" @click="reset()">没有找到文章，清除筛选 ↺</button>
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
.print-caption {align-items:center;justify-content:flex-start}
.print-caption small {margin-left:auto}
.layout-switch {display:flex;align-items:center;gap:6px;font-size:13px;letter-spacing:.08em;padding:4px 0 4px 12px;border-left:1px solid var(--rule)}
.print-tools button {padding:5px 0;letter-spacing:.1em;background:linear-gradient(var(--rose),var(--rose)) left bottom/0 2px no-repeat}
.print-tools button:is(:hover,[aria-pressed=true]) {background-size:100% 2px}
.filters {display:flex;gap:8px;flex-wrap:wrap;margin:-6px 0 20px;font-size:13px}
.filters button {max-width:100%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:5px 9px;background:color-mix(in srgb,var(--mint) 11%,transparent)}
.filters button:hover {background:var(--ink);color:var(--poster-paper)}
.filters .clear {background:none;color:var(--rose)}
.search {display:flex;flex-wrap:wrap;gap:10px;margin-bottom:24px}
.query,.search select {padding:8px 0;border:0;border-bottom:1px solid var(--rule);background:var(--poster-paper);color:inherit;font:inherit;min-width:0}
.query {display:flex;gap:9px;align-items:center;flex:1 1 12em}
.query svg {color:var(--mint);flex:none}
.query:focus-within {border-color:var(--rose);box-shadow:0 1px var(--rose)}
.search input {flex:1;border:0;outline:none;min-width:0;background:none;color:inherit;font:inherit}
.search input:focus-visible {outline:none}
.search select:focus {border-color:var(--rose)}
@media(prefers-reduced-motion:no-preference) {
  .print-tools button {transition:background-size .25s}
  .query,.filters button {transition:background-color .2s,color .2s,border-color .2s,box-shadow .2s}
}
.search input::placeholder {color:var(--mint)}
.search select {max-width:40%}
@media (min-width:580px) and (max-width:950px) {
  .search {flex-wrap:nowrap;font-size:14px;gap:8px;margin-bottom:16px}
  .search select {max-width:26%}
  .query {flex:1}
}
@media(max-width:579px) {.query {flex-basis:100%}.search select {max-width:48%;flex:1}.search {margin-bottom:16px}}
.blank {text-align:center;padding:clamp(28px,6vh,70px) 0;border-bottom:1px solid var(--rule);letter-spacing:.2em}
.blank svg {width:min(70%,280px);color:var(--mint)}
</style>
