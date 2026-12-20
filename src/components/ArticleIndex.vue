<script setup>
import {formatDate} from '../utils/posts'
defineProps({list:Array,page:Number,archive:Boolean})
</script>
<template>
  <ol class="print-list">
    <li v-for="(post,i) in list.slice((page-1)*5,page*5)" :key="post.slug">
      <RouterLink :to="{name:'article',params:{volume:post.volume,slug:post.slug}}">
        <i>{{archive ? formatDate(post.date).slice(0,4) : String((page-1)*5+i+1).padStart(2,'0')}}</i>
        <span :title="post.summary">
          <b v-if="!archive && post.pinned">置顶</b>{{post.title}}
          <small v-if="!archive && post.tags.length">{{post.tags.map(t => '#'+t).join('　')}}</small>
        </span>
        <time>{{formatDate(post.date).slice(5)}}</time>
      </RouterLink>
    </li>
  </ol>
</template>
<style scoped>
.print-list span small {display:block;font:13px/1.6 var(--serif);margin-top:3px}
.print-list b {color:var(--rose);font-size:13px;margin-right:10px}
</style>
