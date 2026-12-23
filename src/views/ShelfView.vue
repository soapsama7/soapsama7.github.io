<script setup>
import { computed, inject, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrintPage from '../components/PrintPage.vue'
import ArticleIndex from '../components/ArticleIndex.vue'
import { getVolume, isArchived } from '../../data/volumes'
import { posts, published, postsOf } from '../utils/posts'

const route = useRoute()
const home = inject('homeFlow', null)
const router = useRouter()
const directArchive = route.query.archive === '1'
const archive = ref(home?.get('archiveOpen') ?? directArchive)
const emit = defineEmits(['section-title'])
watch(archive, value => emit('section-title',value ? '归档' : '文集'), {immediate:true})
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
    <template #ornament>
      <div class="trajectory" aria-hidden="true">
        <svg viewBox="0 0 1000 180" preserveAspectRatio="none" fill="none">
          <path d="M124 178Q410 -15 997 35" stroke="currentColor"
            stroke-dasharray="1 6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
          <path d="M126 176Q432 -72 972 105" stroke="currentColor" opacity=".46" vector-effect="non-scaling-stroke"/>
        </svg>
        <i class="satellite"/><i class="spark"/><i class="spark companion"/>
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
    </template>
  </PrintPage>
</template>

<style scoped>
.shelf :deep(.print-layout) {position:relative}
.shelf :deep(.mast:before) {
  content:'';position:absolute;left:-15%;top:-10%;width:109%;aspect-ratio:1;
  border-radius:50%;z-index:-2;opacity:.52;
  background:radial-gradient(circle,var(--mint) .7px,transparent 1px) 0 0/5px 5px;
  mask-image:linear-gradient(135deg,black 10%,transparent 36% 65%,black 95%)
}
.shelf :deep(.seal i) {
  box-shadow:4px 3px 0 var(--poster-paper),5px 4px 0 var(--mint)
}
.shelf :deep(.seal i:before) {
  content:'';position:absolute;inset:0;border-radius:50%;
  background:repeating-linear-gradient(135deg,var(--mint) 0 1px,transparent 1px 4px);
  clip-path:polygon(0 76%,100% 36%,100% 100%,0 100%);opacity:.65
}
.trajectory {
  position:absolute;pointer-events:none;z-index:-1;color:var(--mint);
  width:100%;height:min(18vh,165px);bottom:calc(100% - 7vh);
}
.trajectory svg {
  width:100%;height:100%;opacity:.52;
  mask-image:linear-gradient(to right,transparent 11%,black 19% 53%,transparent 94%)
}
.trajectory i {position:absolute;translate:-50% -50%}
.satellite {left:48.5%;top:25.4%;width:15px;aspect-ratio:1;border-radius:50%;background:var(--poster-planet)}
.satellite:before {content:'';position:absolute;inset:30% -45%;border:1px solid currentColor;border-radius:50%;rotate:-24deg}
.spark {
  left:73%;top:42%;width:15px;height:20px;background:var(--poster-moon);
  clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)
}
.companion {left:75.5%;top:32%;width:7px;height:10px;background:var(--mint)}
@media(prefers-reduced-motion:no-preference) {
  .satellite {animation:travel 23s ease-in-out infinite alternate}
  .spark {animation:shimmer 6s ease-in-out infinite}
  .companion {animation-delay:-2.4s}
  @keyframes travel {
    0% {left:48.5%;top:25.4%}
    50% {left:57.531%;top:18.82%}
    100% {left:67.164%;top:14.92%}
  }
  @keyframes shimmer {0%,60%,100% {opacity:.72;scale:.92} 80% {opacity:1;scale:1.18}}
}
@media(max-width:850px) {
  .trajectory {height:12vh;bottom:calc(100% - 5vh)}
  .satellite {width:8px}
}
@media(max-height:680px),(max-width:579px) {.trajectory {display:none}}
@media(max-width:579px) {.shelf :deep(.print-layout) {margin-block:0}}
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
