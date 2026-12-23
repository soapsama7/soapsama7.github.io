<script setup>
import { formatDate } from '../utils/posts'
defineProps({list:Array, page:Number, archive:Boolean})
</script>

<template>
  <ol class="entries">
    <li v-for="(post,i) in list.slice((page-1)*5,page*5)" :key="post.slug" :style="{'--order':i}">
      <RouterLink :to="{name:'article',params:{volume:post.volume,slug:post.slug}}">
        <span class="number">{{archive ? formatDate(post.date).slice(0,4) : String((page-1)*5+i+1).padStart(2,'0')}}</span>
        <h2><b v-if="!archive && post.pinned">置顶</b><span>{{post.title}}</span></h2>
        <time>{{archive ? formatDate(post.date).slice(5) : formatDate(post.date)}}</time>
        <p v-if="!archive && post.summary" :title="post.summary">{{post.summary}}</p>
      </RouterLink>
    </li>
  </ol>
</template>

<style scoped>
.entries {list-style:none;padding:0;margin:0;container-type:inline-size}
a {
  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:baseline;
  gap:5px clamp(12px,3cqw,22px);padding:clamp(12px,2vh,20px) 0;border-bottom:1px solid var(--rule)
}
.number {font:italic 17px Georgia,serif;color:var(--mint)}
h2 {margin:0;font:500 clamp(17px,3.3cqw,21px)/1.5 var(--serif);letter-spacing:.04em;overflow-wrap:anywhere}
h2 span {background:linear-gradient(var(--rose),var(--rose)) left bottom/0 1px no-repeat;padding-bottom:3px}
a:is(:hover,:focus-visible) h2 span {background-size:100% 1px}
b {color:var(--rose);font-size:13px;margin-right:10px}
time {font:13px var(--mono);color:var(--mint)}
p {
  grid-column:2/-1;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font:14px/1.7 var(--serif);color:color-mix(in srgb,var(--ink) 75%,transparent)
}
@container (max-width:440px) {
  time {font-size:11px}
  p {font-size:13px;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
}
@media(prefers-reduced-motion:no-preference) {
  h2 span {transition:background-size .32s ease}
  :global(.chapter[data-active] .entries li) {animation:entry-in .42s calc(var(--order) * 55ms) ease-out backwards}
  @keyframes entry-in {from{opacity:0;translate:0 12px}}
}
</style>
