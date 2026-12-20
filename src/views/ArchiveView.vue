<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrintPage from '../components/PrintPage.vue'
import ArticleIndex from '../components/ArticleIndex.vue'
import { posts, matchesText } from '../utils/posts'
import { volumes } from '../../data/volumes'

const route = useRoute()
const router = useRouter()
const q = ref(String(route.query.q || ''))
const tag = ref(String(route.query.tag || ''))
watch(() => route.query, query => {
  q.value = String(query.q || '')
  tag.value = String(query.tag || '')
})
const archives = volumes.filter(v => v.archiveOnly)
const scope = computed(() => archives.find(v => v.dir === route.query.volume))
const source = computed(() => scope.value ? posts.filter(p => p.volume === scope.value.dir) : posts)
const tags = computed(() => [...new Set(source.value.flatMap(p => p.tags))])
const matches = computed(() => source.value.filter(p =>
  (!tag.value || p.tags.includes(tag.value)) && matchesText(p,q.value)))
function sync(){
  router.replace({query:{volume:scope.value?.dir, q:q.value || undefined, tag:tag.value || undefined}})
}
function choose(t){
  tag.value = t
  sync()
}
</script>
<template>
  <PrintPage title="归档" subtitle="記事の検索" :total="Math.ceil(matches.length/5)">
    <template #tools>
      <nav class="print-tools" aria-label="归档范围">
        <RouterLink to="/archive" :aria-current="!scope || undefined">全部</RouterLink>
        <RouterLink v-for="v in archives" :key="v.dir" :to="{name:'archive',query:{volume:v.dir}}"
          :aria-current="scope===v || undefined">{{v.title}}</RouterLink>
      </nav>
      <input type="search" aria-label="搜索文章" v-model="q" @input="sync" placeholder="查找标题、正文、年份…">
      <div class="filter">
        <button v-for="t in ['',...tags]" :key="t" :aria-pressed="tag===t" @click="choose(t)">{{t || '全部'}}</button>
      </div>
      <RouterLink to="/shelf" class="print-action">← 文集</RouterLink>
    </template>
    <template #default="{page}">
      <div class="print-caption" aria-live="polite">{{scope?.title || '全部归档'}} <small>共 {{matches.length}} 篇</small></div>
      <ArticleIndex :list="matches" :page="page" archive/>
      <button v-if="!matches.length" class="print-empty" @click="q='';choose('')">没有找到文章，清除筛选</button>
    </template>
  </PrintPage>
</template>
<style scoped>
input {width:100%;font:inherit;padding:10px 0;color:inherit;background:none;border:none;border-bottom:1px solid var(--mint)}
input::placeholder {color:color-mix(in srgb,var(--poster-type) 77%,transparent)}
.filter {display:flex;flex-wrap:wrap;gap:8px 14px;margin:18px 0;font-size:14px}
.filter button {padding:3px 0}
.filter [aria-pressed=true] {color:var(--mint);border-bottom:1px solid var(--rose)}
</style>
