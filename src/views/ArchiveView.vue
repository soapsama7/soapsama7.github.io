<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PrintPage from '../components/PrintPage.vue'
import ArticleIndex from '../components/ArticleIndex.vue'
import { posts, formatDate } from '../utils/posts'

const route = useRoute()
const router = useRouter()
const q = ref(String(route.query.q || ''))
const tag = ref(String(route.query.tag || ''))
watch(() => route.query, query => {
  q.value = String(query.q || '')
  tag.value = String(query.tag || '')
})
const tags = [...new Set(posts.flatMap(p => p.tags))]
const year = p => formatDate(p.date).slice(0,4) || '未标日期'
const matches = computed(() => posts.filter(p =>
  (!tag.value || p.tags.includes(tag.value)) &&
  [p.title,p.summary,p.tags.join(' '),year(p),p.html.replace(/<[^>]+>/g,' ')]
    .join(' ').toLowerCase().includes(q.value.trim().toLowerCase())
))
function sync(){
  router.replace({query:{q:q.value || undefined, tag:tag.value || undefined}})
}
function choose(t){
  tag.value = t
  sync()
}
</script>
<template>
  <PrintPage title="归档" subtitle="記事の検索" :total="Math.ceil(matches.length/5)">
    <template #tools>
      <input type="search" aria-label="搜索文章" v-model="q" @input="sync" placeholder="查找标题、正文、年份…">
      <div class="filter">
        <button v-for="t in ['',...tags]" :key="t" :aria-pressed="tag===t" @click="choose(t)">{{t || '全部'}}</button>
      </div>
      <RouterLink to="/shelf" class="print-action">← 文集</RouterLink>
    </template>
    <template #default="{page}">
      <div class="print-caption" aria-live="polite">文章索引 <small>共 {{matches.length}} 篇</small></div>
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
