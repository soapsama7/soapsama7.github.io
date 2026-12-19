<script setup>
import { useRoute } from 'vue-router'
import Folio from '../components/Folio.vue'
import { volumes, getVolume } from '../../data/volumes'
import { asset } from '../../data/cover'
import { postsOf, yearsOf, formatDate } from '../utils/posts'

const route = useRoute()
const book = getVolume(route.params.volume) || volumes.find(v => postsOf(v.dir).length) || volumes[0]
const list = postsOf(book.dir)
const count = 5
</script>

<template>
  <Folio label="文集" :total="Math.max(1,Math.ceil(list.length/count))">
    <template #left>
      <h1 class="folio-title">文集 <small>文 庫 選 集</small></h1>
      <div class="bindings">
        <RouterLink v-for="v in volumes" :key="v.dir" :to="{name:'volume',params:{volume:v.dir}}"
          :aria-current="book.dir===v.dir?'true':undefined" class="binding">
          <span class="jacket-art">
            <img :src="asset(v.cover || 'journal/sea.webp')" alt="">
            <b>{{v.title}}</b>
          </span>
          <span>{{v.title}} · {{postsOf(v.dir).length}} 篇</span>
        </RouterLink>
      </div>
      <p class="pen">{{ book.desc }}</p>
    </template>
    <template #right="{page}">
      <h2 class="folio-title">{{book.title}} <small>{{yearsOf(book.dir)}}</small></h2>
      <ol class="chapters" v-if="list.length">
        <li v-for="(p,i) in list.slice((page-1)*count,page*count)" :key="p.slug">
          <RouterLink :title="p.title" :to="{name:'article',params:{volume:p.volume,slug:p.slug}}">
            <i>{{String((page-1)*count+i+1).padStart(2,'0')}}</i>
            <span>{{p.title}}</span><time>{{formatDate(p.date).slice(5)}}</time>
          </RouterLink>
        </li>
      </ol>
      <div v-else class="unwritten"><img :src="asset('cover/flower.webp')" alt="">此册尚无篇目</div>
    </template>
    <template #actions><RouterLink to="/archive" class="ink-link">检索与归档</RouterLink></template>
  </Folio>
</template>
