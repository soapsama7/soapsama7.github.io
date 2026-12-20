<script setup>
import PrintPage from '../components/PrintPage.vue'
import { asset } from '../../data/cover'

const {section} = defineProps({section:Object})
const pages = import.meta.glob('../../data/pages/*.md', {eager:true,import:'default'})
const items = section.items || []
const links = section.type === 'links'
function domain(url) {
  try { return new URL(url).hostname } catch { return url }
}
</script>
<template>
  <PrintPage :section-path="section.path" :title="section.title" :subtitle="links ? '隣の窓' : ''" :total="Math.ceil(items.length/4)">
    <template #tools>
      <p class="print-aside">{{section.desc}}</p>
    </template>
    <template #default="{page}">
      <template v-if="links">
        <svg class="airmail" viewBox="0 0 540 110" aria-hidden="true">
          <path d="M5 87Q92 16 169 62C282 134 306 7 249 26C191 45 287 166 452 31" fill="none" stroke="currentColor" stroke-dasharray="5 6"/>
          <circle cx="5" cy="87" r="5" fill="var(--poster-planet)"/>
          <g transform="translate(467 26) rotate(-11)">
            <path d="M-34 -17L52 -14L-20 0Z" fill="#fff4d1"/>
            <path d="M-20 0L52 -14L-16 25Z" fill="#4aa9a4"/>
            <path d="M-12 5L52 -14L9 28Z" fill="#fff4d1"/>
            <path d="M-16 25L-12 5L-3 15Z" fill="var(--poster-corner)"/>
          </g>
        </svg>
        <div v-if="items.length" class="stations">
          <a v-for="(item,i) in items.slice((page-1)*4,page*4)" :key="item.url" :href="item.url"
            target="_blank" rel="noopener noreferrer">
            <img v-if="item.avatar" :src="asset(item.avatar)" alt="">
            <i v-else>{{String((page-1)*4+i+1).padStart(2,'0')}}</i>
            <span><strong>{{item.title}}</strong><small>{{item.desc}}</small></span>
            <span class="address">{{domain(item.url)}}<small v-if="item.date">{{item.date}}</small></span>
            <b>↗</b>
          </a>
        </div>
        <p v-else>暂时没有链接。</p>
      </template>
      <article v-else-if="pages['../../data/pages/' + section.file]" class="prose"
        v-html="pages['../../data/pages/' + section.file].html"/>
      <p v-else>这一页暂时没有内容。</p>
    </template>
  </PrintPage>
</template>
<style scoped>
.airmail {width:100%;color:var(--mint);margin-bottom:18px}
.stations {border-top:1px solid var(--cream)}
.stations a {display:flex;gap:4%;align-items:center;padding:25px 0;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}
.stations img {width:48px;aspect-ratio:1;border-radius:50%;object-fit:cover}
.stations i,.address {font:italic 16px Georgia,serif;color:var(--mint)}
.stations strong {font-size:clamp(22px,2vw,32px);font-weight:400;letter-spacing:.08em}
.stations small {display:block;margin-top:10px;color:color-mix(in srgb,var(--poster-type) 77%,transparent);letter-spacing:.1em}
.address {margin-left:auto;text-align:right}
.stations b {font-size:28px;font-weight:400;color:var(--rose)}
@media(max-width:620px) {
  .stations a {display:grid;grid-template-columns:auto 1fr auto;row-gap:10px}
  .address {grid-column:2;margin-left:0;text-align:left}
  .stations b {grid-area:1/3}
}
@media(prefers-reduced-motion:no-preference) {
  .airmail path:first-child {animation:mail-trail 18s linear infinite}
  @keyframes mail-trail {to{stroke-dashoffset:-110}}
}
</style>
