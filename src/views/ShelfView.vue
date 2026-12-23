<script setup>
import { computed, inject, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrintPage from '../components/PrintPage.vue'
import ArticleIndex from '../components/ArticleIndex.vue'
import ShelfQuill from '../components/ShelfQuill.vue'
import { getVolume, isArchived } from '../../data/volumes'
import { posts, published, postsOf } from '../utils/posts'

const route = useRoute()
const home = inject('homeFlow', null)
const router = useRouter()
const directArchive = route.query.archive === '1'
const archive = ref(home?.get('archiveOpen') ?? directArchive)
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
    year:''
  })
  home?.set(key,state)
  return state
}
const articles = createFilters(false)
const archives = createFilters(true)
const filters = computed(() => archive.value ? archives : articles)
const years = computed(() => [...new Set(source.value.map(p => p.date.slice(0,4)).filter(Boolean))].sort().reverse())
const list = computed(() => {
  const { folder, year } = filters.value
  return (folder ? postsOf(folder) : source.value).filter(p => p.date.startsWith(year))
})

function switchList() {
  archive.value = !archive.value
  home?.set('archiveOpen', archive.value)
  if (directArchive && !archive.value) router.replace('/shelf')
}
function reset() {
  Object.assign(filters.value,{folder:'',year:''})
}
</script>

<template>
  <PrintPage :key="archive" class="shelf" :section-path="archive ? '/archive' : '/shelf'"
    :title="archive ? '归档' : '文集'" :subtitle="archive ? '記事の記録' : '文章の記録'"
    :reset-key="JSON.stringify(filters)" :total="Math.ceil(list.length/5)">
    <template #decoration v-if="home">
      <div class="running-head" aria-hidden="true">
        <i/> COLLECTED WRITINGS
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="7"/><path d="M12 0v24M0 12h24"/>
        </svg>
      </div>
    </template>
    <template #ornament>
      <div class="trajectory" aria-hidden="true">
        <svg viewBox="0 0 1000 180" preserveAspectRatio="none" fill="none">
          <path d="M155 173C235 70 440 20 680 48S910 92 997 9" stroke="currentColor"
            stroke-dasharray="2 6" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".5"/>
        </svg>
        <i class="saturn"/><i class="spark"/><i class="point"/>
      </div>
    </template>
    <template #tools>
      <nav v-if="folders.length > 1 || archive" class="print-tools" :aria-label="archive ? '归档范围' : '文章分类'">
        <button :aria-pressed="!filters.folder" @click="filters.folder=''">全部 <small>{{source.length}}</small></button>
        <button v-for="dir in folders" :key="dir" :aria-pressed="filters.folder===dir" @click="filters.folder=filters.folder===dir?'':dir">
          {{getVolume(dir)?.title || dir}} <small>{{postsOf(dir).length}}</small>
        </button>
      </nav>
      <p v-else-if="!folders.length" class="print-aside">读书、散步，以及代码里卡住过的地方。</p>
      <button class="print-action" @click="switchList">{{archive ? '← 返回文集' : '归档　→'}}</button>
    </template>
    <template #default="{page}">
      <div class="print-caption" aria-live="polite">
        {{getVolume(filters.folder)?.title || filters.folder || (archive ? '全部归档' : '全部文章')}}
        <small>共 {{list.length}} 篇</small>
        <select v-if="archive && years.length>1" v-model="filters.year" aria-label="按年份筛选">
          <option value="">全部年份</option>
          <option v-for="year in years" :key="year">{{year}}</option>
        </select>
      </div>
      <ArticleIndex v-if="list.length" :list="list" :page="page" :archive="archive"/>
      <button v-else-if="source.length" class="print-empty" @click="reset()">没有找到文章，清除筛选 ↺</button>
      <div v-else class="blank">
        <svg viewBox="0 0 280 90" aria-hidden="true">
          <path d="M12 62 68 35 125 54 167 16 220 48 268 34" stroke="currentColor" stroke-dasharray="3 5" fill="none"/>
          <g fill="currentColor"><circle cx="12" cy="62" r="3"/><circle cx="68" cy="35" r="4"/><circle cx="125" cy="54" r="3"/><circle cx="220" cy="48" r="4"/><circle cx="268" cy="34" r="3"/></g>
          <path fill="var(--rose)" d="M167 2Q168 15 180 16Q168 17 167 30Q166 17 154 16Q166 15 167 2"/>
        </svg>
        <p>第一篇，还在路上。</p>
      </div>
      <ShelfQuill v-if="!archive && list.length > 0 && list.length <= 2"/>
    </template>
  </PrintPage>
</template>

<style scoped>
.shelf :deep(.print-layout) {position:relative}
.running-head,.trajectory {position:absolute;pointer-events:none;color:var(--mint)}
.running-head {
  top:-8vh;right:max(10.5vw,calc(50% - 570px));display:flex;align-items:center;gap:16px;
  font:500 10px/1.4 var(--mono);letter-spacing:.24em
}
.running-head i {width:48px;height:9px;background:repeating-linear-gradient(120deg,currentColor 0 1px,transparent 1px 4px);opacity:.65}
.trajectory {width:100%;height:min(16vh,145px);bottom:calc(100% - 5vh);z-index:-1}
.trajectory svg {display:block;width:100%;height:100%}
.trajectory i {position:absolute;translate:-50% -50%}
.saturn {left:53%;top:23%;width:19px;height:19px;border-radius:50%;background:var(--poster-planet)}
.saturn:after {content:'';position:absolute;inset:30% -40%;border:1px solid currentColor;border-radius:50%;rotate:-19deg}
.spark {right:13%;top:36%;width:17px;height:21px;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);background:var(--poster-moon)}
.point {left:99.7%;top:5%;width:6px;height:6px;border-radius:50%;background:currentColor}
@media(max-height:680px),(max-width:850px) {
  .running-head {right:8vw;top:-58px;gap:9px}
  .running-head i {display:none}
}
@media(min-width:580px) and (max-width:850px) {
  .trajectory {height:11vh;bottom:calc(100% - 4vh)}
  .saturn {width:13px;height:13px}
  .spark {width:12px;height:15px}
}
@media(max-height:680px),(max-width:579px) {.trajectory {display:none}}
@media(max-width:620px) {.running-head {display:none}}
@media(max-width:579px) {
  .shelf :deep(.print-layout) {margin-block:0}
}
.print-action {display:block}
.print-caption {align-items:center;justify-content:flex-start}
.print-caption small {margin-left:auto}
.print-caption select {background:var(--poster-paper);color:var(--mint);border:0;font:14px var(--serif)}
.print-tools button {padding:5px 0;letter-spacing:.1em;background:linear-gradient(var(--rose),var(--rose)) left bottom/0 2px no-repeat}
.print-tools button:is(:hover,[aria-pressed=true]) {background-size:100% 2px}
@media(prefers-reduced-motion:no-preference) {.print-tools button {transition:background-size .25s}}
.blank {text-align:center;padding:clamp(28px,6vh,70px) 0;border-bottom:1px solid var(--rule);letter-spacing:.2em}
.blank svg {width:min(70%,280px);color:var(--mint)}
</style>
