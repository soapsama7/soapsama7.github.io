<script setup>
import {formatDate} from '../utils/posts'
defineProps({list:Array,page:Number,archive:Boolean})
</script>
<template>
  <ol class="print-list">
    <li v-for="(post,i) in list.slice((page-1)*5,page*5)" :key="post.slug">
      <RouterLink :to="{name:'article',params:{volume:post.volume,slug:post.slug}}">
        <i>{{archive ? formatDate(post.date).slice(0,4) : String((page-1)*5+i+1).padStart(2,'0')}}</i>
        <span>{{post.title}}</span>
        <time>{{formatDate(post.date).slice(5)}}</time>
      </RouterLink>
    </li>
  </ol>
</template>
