<script setup>
import Folio from '../components/Folio.vue'
import PageShell from '../components/PageShell.vue'
import { neighbourOf } from '../../data/structure'
import { asset } from '../../data/cover'

const { section } = defineProps({ section: Object })
const pages = import.meta.glob('../../data/pages/*.md', { eager: true, import: 'default' })
const items = section.items || []
</script>

<template>
  <Folio v-if="section.type==='links'" :label="section.title" :total="Math.ceil(items.length/2)">
    <template #left>
      <h1 class="folio-title">{{section.title}} <small>{{section.desc}}</small></h1>
      <img class="envelope" :src="asset('journal/envelope.webp')" alt="">
    </template>
    <template #right="{page}">
      <div class="mail">
        <a v-for="item in items.slice((page-1)*2,page*2)" :key="item.url" class="postcard"
           :href="item.url" target="_blank" rel="noopener noreferrer">
          <img :src="asset(item.avatar || 'journal/stamp.webp')" alt="">
          <small>POST CARD　·　{{item.date || '航空便'}}</small>
          <strong>{{item.title}} ↗</strong>
          <span>{{item.desc}}</span>
        </a>
      </div>
      <p v-if="!items.length" class="pen">这一页暂时留白。</p>
    </template>
  </Folio>
  <PageShell v-else :chapter="section.title" :title="section.title" :lead="section.desc" v-bind="neighbourOf(section.path)">
    <article v-if="pages['../../data/pages/' + section.file]" class="prose"
      v-html="pages['../../data/pages/' + section.file].html"/>
    <p v-else>这一页暂时没有内容。</p>
  </PageShell>
</template>
