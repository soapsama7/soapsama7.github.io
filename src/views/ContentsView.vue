<script setup>
import Folio from '../components/Folio.vue'
import { contents } from '../../data/structure'
import { asset,cover } from '../../data/cover'
</script>

<template>
  <Folio label="目次" :total="Math.max(1,Math.ceil(contents.length/5))">
    <template #left>
      <h1 class="folio-title">目次</h1>
      <img class="index-art" :src="asset(cover.rightArt || 'cover/train.webp')" alt="">
    </template>
    <template #right="{page}">
      <ol class="index-list">
        <li v-for="(item,i) in contents.slice((page-1)*5,page*5)" :key="item.path">
          <RouterLink :to="item.path" class="ink-link">
            <i>{{String((page-1)*5+i+1).padStart(2,'0')}}</i>
            {{ item.title }} <small>{{ item.desc }}</small>
          </RouterLink>
        </li>
      </ol>
    </template>
  </Folio>
</template>
