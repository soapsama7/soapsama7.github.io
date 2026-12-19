<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Folio from '../components/Folio.vue'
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
  <Folio label="归档" :total="Math.max(1,Math.ceil(matches.length/5))">
    <template #left>
    <h1 class="folio-title">检索 <small>共 {{matches.length}} 篇</small></h1>
    <div class="catalog">
    <input type="search" aria-label="搜索文章" v-model="q" @input="sync" placeholder="查找标题、正文、年份…">
    <div class="tags">
      <button v-for="t in ['',...tags]" :key="t" :aria-pressed="tag===t" @click="choose(t)">{{t || '全部'}}</button>
    </div>
    </div>
    </template>
    <template #right="{page}">
      <h2 class="folio-title">归档</h2>
      <ol class="chapters">
        <li v-for="p in matches.slice((page-1)*5,page*5)" :key="p.slug">
          <RouterLink :to="{name:'article',params:{volume:p.volume,slug:p.slug}}">
            <i>{{year(p)}}</i><span>{{p.title}}</span><time>{{formatDate(p.date).slice(5)}}</time>
          </RouterLink>
        </li>
        <li v-if="!matches.length"><button @click="q='';choose('')">没有找到文章，清除筛选</button></li>
      </ol>
    </template>
    <template #actions><RouterLink to="/shelf" class="ink-link">文集</RouterLink></template>
  </Folio>
</template>
