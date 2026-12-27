<script setup>
import { computed } from 'vue'
import { formatDate } from '../utils/posts'
import { readPosition } from '../utils/reading'
const props = defineProps({list:Array, page:Number, archive:Boolean})
const rows = computed(() => props.list.slice((props.page-1)*5,props.page*5).map(post => {
  const {ratio} = readPosition(post)
  return {post, percent:ratio ? Math.max(1,Math.min(99,Math.round(ratio*100))) : 0}
}))
</script>

<template>
  <ol class="entries">
    <li v-for="({post,percent},i) in rows" :key="post.volume+'/'+post.slug" :style="{'--order':i}">
      <RouterLink :to="{name:'article',params:{volume:post.volume,slug:post.slug}}">
        <span class="number">{{archive ? formatDate(post.date).slice(0,4) : String((page-1)*5+i+1).padStart(2,'0')}}</span>
        <h2>
          <b v-if="post.draft">草稿</b>
          <b v-else-if="!archive && post.pinned">置顶</b>
          <span>{{post.title}}</span>
        </h2>
        <div class="meta">
          <time>{{archive ? formatDate(post.date).slice(5) : formatDate(post.date)}}</time>
          <small v-if="percent">读至 {{percent}}%</small>
        </div>
        <i v-if="percent" aria-hidden="true" :style="{width:percent+'%'}"/>
        <p v-if="!archive && post.summary" :title="post.summary">{{post.summary}}</p>
      </RouterLink>
    </li>
  </ol>
</template>

<style scoped>
.entries {list-style:none;padding:0;margin:0;container-type:inline-size}
a {
  position:relative;
  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:baseline;
  gap:5px clamp(12px,3cqw,22px);padding:clamp(12px,2vh,20px) 0;border-bottom:1px solid var(--rule)
}
.number {font:italic 17px Georgia,serif;color:var(--mint)}
h2 {margin:0;font:500 clamp(17px,3.3cqw,21px)/1.5 var(--serif);letter-spacing:.04em;overflow-wrap:anywhere}
h2 span {background:linear-gradient(var(--rose),var(--rose)) left bottom/0 1px no-repeat;padding-bottom:3px}
a:is(:hover,:focus-visible) h2 span {background-size:100% 1px}
b {color:var(--rose);font-size:13px;margin-right:10px}
time {font:13px var(--mono);color:var(--mint)}
.meta {display:grid;gap:5px;text-align:right;white-space:nowrap}
.meta small {color:var(--rose);font-size:12px}
i {position:absolute;bottom:-1px;left:0;height:1px;background:var(--rose)}
p {
  grid-column:2/-1;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font:14px/1.7 var(--serif);color:color-mix(in srgb,var(--ink) 75%,transparent)
}
@container (max-width:440px) {
  a {gap:4px 9px;padding-block:11px}
  h2 {font-size:16px;text-wrap:pretty}
  .number {font-size:15px}
  time {font-size:11px}
  p {font-size:13px;white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}
}
@media(prefers-reduced-motion:no-preference) {
  h2 span {transition:background-size .32s ease}
  :global(.chapter[data-active] .entries li) {animation:entry-in .42s calc(var(--order) * 55ms) ease-out backwards}
  @keyframes entry-in {from{opacity:0;translate:0 12px}}
}
</style>
