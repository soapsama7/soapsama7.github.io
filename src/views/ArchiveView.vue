<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PageShell from '../components/PageShell.vue'
import { posts, formatDate } from '../utils/posts'
import { neighbourOf } from '../../data/structure'
const route = useRoute()
const router = useRouter()
const q = ref(String(route.query.q || ''))
const tag = ref(String(route.query.tag || ''))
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
  <PageShell chapter="索引" title="文章归档" v-bind="neighbourOf('/archive')">
    <input type="search" aria-label="搜索文章" v-model="q" @input="sync" placeholder="查找标题、正文、年份…">
    <div class="tags">
      <button v-for="t in ['',...tags]" :key="t" :aria-pressed="tag===t" @click="choose(t)">{{t || '全部'}}</button>
    </div>
    <small aria-live="polite">共 {{matches.length}} 篇</small>
    <template v-for="(p,i) in matches" :key="p.slug">
      <h3 v-if="!i || year(matches[i-1])!==year(p)">{{year(p)}}</h3>
      <RouterLink class="entry" :to="{name:'article',params:{volume:p.volume,slug:p.slug}}">
        <time>{{formatDate(p.date).slice(5)}}</time><span>{{p.title}}</span>↗
      </RouterLink>
    </template>
    <button v-if="!matches.length" @click="q='';choose('')">没有找到文章，清除筛选</button>
  </PageShell>
</template>
