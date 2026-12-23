<script setup>
import { reactive } from 'vue'
import { formatDate } from '../utils/posts'
import { asset } from '../../data/cover'
const props = defineProps({list:Array,page:Number,archive:Boolean,compact:Boolean,tag:String,query:String})
function parts(text) {
  if (!props.query) return [text]
  const pattern = props.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return text.split(new RegExp('(' + pattern + ')', 'ig'))
}
defineEmits(['filter'])
const broken = reactive(new Set())
</script>
<template>
  <ol class="entries" :class="{compact:archive || compact}">
    <li v-for="(post,i) in list.slice((page-1)*5,page*5)" :key="post.slug" :style="{'--order':i}">
      <span class="number">{{archive ? formatDate(post.date).slice(0,4) : String((page-1)*5+i+1).padStart(2,'0')}}</span>
      <div class="entry-body">
        <div class="meta">
          <time>{{archive ? formatDate(post.date).slice(5) : formatDate(post.date)}}</time>
          <b v-if="!archive && post.pinned">置顶</b>
        </div>
        <h2>
          <RouterLink :to="{name:'article',params:{volume:post.volume,slug:post.slug}}">
            <span><template v-for="(part,j) in parts(post.title)" :key="j"><mark v-if="j%2">{{part}}</mark><template v-else>{{part}}</template></template></span>
          </RouterLink>
        </h2>
        <template v-if="!archive && !compact">
          <p v-if="post.summary"><template v-for="(part,j) in parts(post.summary)" :key="j"><mark v-if="j%2">{{part}}</mark><template v-else>{{part}}</template></template></p>
          <div v-if="post.tags.length" class="keywords">
            <button v-for="t in post.tags" :key="t" :aria-pressed="tag===t" @click="$emit('filter',tag===t?'':t)">#{{t}}</button>
          </div>
        </template>
      </div>
      <div v-if="!archive && !compact && post.cover && !broken.has(post.cover)" class="thumb">
        <img :src="asset(post.cover)" alt="" loading="lazy" referrerpolicy="no-referrer" @error="broken.add(post.cover)">
      </div>
      <span class="arrow" aria-hidden="true">↗</span>
    </li>
  </ol>
</template>
<style scoped>
.entries {list-style:none;padding:0;margin:0;container-type:inline-size}
mark {background:var(--ink);color:var(--poster-paper)}
li {position:relative;display:flex;align-items:flex-start;gap:clamp(12px,3cqw,24px);padding:24px 0;border-bottom:1px solid var(--rule)}
.number {font:italic 20px/1 Georgia,serif;color:var(--mint)}
.entry-body {flex:1;min-width:0;overflow-wrap:anywhere}
.meta {display:flex;gap:12px;align-items:center;font:13px/1.5 var(--mono);letter-spacing:.08em;color:var(--mint)}
.meta b {color:var(--rose);font-weight:500}
h2 {margin:7px 0 0;font:600 clamp(19px,4cqw,26px)/1.48 var(--serif);letter-spacing:.045em}
h2 a:after {content:'';position:absolute;inset:0;z-index:1}
h2 span {background:linear-gradient(var(--rose),var(--rose)) left bottom/0 2px no-repeat;padding-bottom:3px}
h2 a:is(:hover,:focus-visible) span {background-size:100% 2px}
p {font-size:14px;line-height:1.85;margin:9px 0 0;color:color-mix(in srgb,var(--ink) 82%,transparent);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.keywords {display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:10px}
.keywords button {position:relative;z-index:2;padding:3px 0;color:var(--mint);font:13px/1.5 var(--serif)}
.keywords button:is(:hover,:focus-visible,[aria-pressed=true]) {color:var(--rose);text-decoration:underline;text-underline-offset:4px}
.thumb {align-self:center;width:28%;aspect-ratio:1.65;overflow:hidden}
.thumb img {display:block;width:100%;height:100%;object-fit:cover}
.arrow {color:var(--mint);font:20px/1 system-ui}
li:has(a:is(:hover,:focus-visible)) .arrow {color:var(--rose);translate:3px -3px}
.compact li {align-items:center;padding:16px 0}
.compact .entry-body {display:flex;align-items:baseline;gap:12px}
.compact h2 {margin:0;font-size:clamp(16px,3cqw,19px);font-weight:500}
.compact .number {font-size:16px}
.compact .meta {flex:none}
.entries:not(.compact) li:only-child:has(.thumb) {display:grid;grid-template-columns:auto 1fr auto}
.entries:not(.compact) li:only-child .thumb {grid-area:1/1/2/-1;width:100%;aspect-ratio:8/3;max-height:24vh;background:#19363e}
.entries:not(.compact) li:only-child img {object-fit:contain}
@container (max-width:460px) {
  .compact .entry-body {display:block}
  .compact li {align-items:flex-start}
  .thumb {width:24%;aspect-ratio:1}
  .arrow {font-size:16px}
  li {padding:16px 0}
}
@media(prefers-reduced-motion:no-preference) {
  h2 span {transition:background-size .32s ease}
  .arrow,.thumb img {transition:translate .24s,scale .48s}
  li:has(a:hover) img {scale:1.035}
  :global(.chapter[data-active] .entries li) {animation:entry-in .42s calc(var(--order) * 55ms) ease-out backwards}
  @keyframes entry-in {from{opacity:0;translate:0 12px}}
}
</style>
