<script setup>
import { useRoute } from 'vue-router'
import PrintPage from '../components/PrintPage.vue'
import ArticleIndex from '../components/ArticleIndex.vue'
import { volumes, getVolume } from '../../data/volumes'
import { postsOf, yearsOf } from '../utils/posts'

const route = useRoute()
const book = getVolume(route.params.volume || route.query.volume) || volumes.find(v => postsOf(v.dir).length) || volumes[0]
const list = postsOf(book.dir)
</script>

<template>
  <PrintPage section-path="/shelf" title="文集" subtitle="文章の記録" :total="Math.ceil(list.length/5)">
    <template #tools>
      <nav class="print-tools" aria-label="选择分册">
        <RouterLink v-for="v in volumes" :key="v.dir" :to="{name:'volume',params:{volume:v.dir}}"
          :aria-current="book.dir===v.dir?'true':undefined">{{v.title}} <small>{{postsOf(v.dir).length}}</small></RouterLink>
      </nav>
      <p class="print-aside">{{book.desc}}</p>
      <RouterLink to="/archive" class="print-action">检索与归档　↗</RouterLink>
    </template>
    <template #default="{page}">
      <div class="print-caption">{{book.title}}<small>{{yearsOf(book.dir)}}</small></div>
      <ArticleIndex v-if="list.length" :list="list" :page="page"/>
      <p v-else class="print-empty">此册尚无篇目。</p>
    </template>
  </PrintPage>
</template>
