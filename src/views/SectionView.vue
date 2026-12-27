<script setup>
import { ref } from 'vue'
import FriendLetter from '../components/FriendLetter.vue'
import PrintPage from '../components/PrintPage.vue'
import { asset } from '../../data/cover'

const {section} = defineProps({section:Object})
const pages = import.meta.glob('../../data/pages/*.md', {eager:true,import:'default'})
const items = section.items || []
const links = section.type === 'links'
const exchange = ref(false)
const failedAvatars = ref(new Set())
function domain(url) {
  try { return new URL(url).hostname } catch { return url }
}
</script>
<template>
  <PrintPage :section-path="section.path" :title="section.title" :subtitle="links ? '隣の窓' : ''" :total="exchange ? 1 : Math.ceil(items.length/4)">
    <template #tools>
      <p class="print-aside">{{section.desc}}<span v-if="links">　·　{{items.length}} 站</span></p>
      <button v-if="links" class="print-action exchange" :aria-expanded="exchange" @click="exchange=!exchange">
        <template v-if="exchange">← 返回友链</template>
        <template v-else>
          <svg width="22" height="18" viewBox="0 0 24 20" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">
            <rect x="1" y="3" width="22" height="15" rx="1"/>
            <path d="M1 18l8-8m6 0 8 8"/>
            <path class="flap" d="M1 3l11 9 11-9" fill="var(--poster-paper)"/>
          </svg>
          交换友链 →
        </template>
      </button>
    </template>
    <template #default="{page}">
      <template v-if="links">
        <svg class="airmail" viewBox="0 0 540 110" aria-hidden="true">
          <path d="M5 87Q92 16 169 62C282 134 306 7 249 26C191 45 287 166 452 31" fill="none" stroke="currentColor" stroke-dasharray="5 6"/>
          <circle cx="5" cy="87" r="5" fill="var(--poster-planet)"/>
          <g transform="translate(467 26) rotate(-11)">
            <path d="M-34 -17L52 -14L-20 0Z" fill="#fff4d1"/>
            <path d="M-20 0L52 -14L-16 25Z" fill="var(--poster-planet)"/>
            <path d="M-12 5L52 -14L9 28Z" fill="#fff4d1"/>
            <path d="M-16 25L-12 5L-3 15Z" fill="var(--poster-corner)"/>
          </g>
        </svg>
        <FriendLetter v-if="exchange"/>
        <div v-else-if="items.length" class="stations">
          <a v-for="(item,i) in items.slice((page-1)*4,page*4)" :key="item.url" :href="item.url"
            target="_blank" rel="noopener noreferrer" :style="{'--stamp':item.color || 'var(--poster-accent)'}">
            <span class="stamp" aria-hidden="true">
              <img v-if="item.avatar && !failedAvatars.has(item.avatar)" :src="asset(item.avatar)" alt="" @error="failedAvatars.add(item.avatar)">
              <svg v-else viewBox="0 0 72 82">
                <path d="M42 12a17 17 0 1 0 16 25A19 19 0 0 1 42 12Z" fill="#ffde8d"/>
                <path d="M14 25l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6ZM56 10l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="#fff7df"/>
                <path d="M0 61 12 50l13 9 14-15 18 17 8-7 7 6v22H0Z" fill="#fff7df" opacity=".28"/>
                <path d="M0 67Q30 54 72 72V82H0Z" fill="#fff7df"/>
                <text x="36" y="78" font-size="12" text-anchor="middle" fill="#273454" font-family="Georgia">{{String((page-1)*4+i+1).padStart(2,'0')}}</text>
              </svg>
            </span>
            <span><strong>{{item.title}}</strong><small>{{item.desc}}</small></span>
            <span class="address">{{domain(item.url)}}<small v-if="item.date">{{item.date}}</small></span>
            <b aria-hidden="true">↗</b>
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
.exchange {display:inline-flex;align-items:center;gap:10px;min-height:44px}
.exchange svg {overflow:visible}
.exchange:is(:hover,:focus-visible) {color:var(--rose)}
@media(prefers-reduced-motion:no-preference) {
  .flap {transform-origin:center 3px;transition:transform .32s}
  .exchange:is(:hover,:focus-visible) .flap {transform:scaleY(-.82)}
}
@media(max-width:579px){
  .print-aside:has(+.exchange) {display:none}
  .exchange {align-self:center;grid-row:1/3;gap:6px}
}
.airmail {display:block;width:100%;max-height:15dvh;color:var(--mint);margin-bottom:1vh}
.stations {border-top:1px solid var(--cream);container-type:inline-size}
.stations a {position:relative;display:flex;gap:4%;align-items:center;padding:clamp(14px,2.3vh,26px) 1%;border-bottom:1px solid var(--rule);overflow-wrap:anywhere}
.stamp {flex:none;display:grid;width:clamp(62px,12cqw,94px);aspect-ratio: .88;padding:6px;background:#fff8e5;transform:rotate(-5deg);
  mask:radial-gradient(circle at top,transparent 1.65px,black 2px) top/8px 52% round no-repeat,
    radial-gradient(circle at bottom,transparent 1.65px,black 2px) bottom/8px 52% round no-repeat}
.stamp :is(img,svg) {width:100%;height:100%;min-height:0;object-fit:cover;background:var(--stamp)}
.stations a:nth-child(even) .stamp {transform:rotate(4deg)}
.stations:has(a:nth-child(3)) .stamp {width:clamp(50px,8vh,67px)}
.stations:has(a:nth-child(3)) a {padding-block:1.4vh}
@media(max-width:579px) {
  .airmail {max-height:9dvh}
  .stations:has(a:nth-child(3)) a {padding-block:clamp(7px,1.1dvh,12px)}
}
.stations a:after {content:"";position:absolute;inset:auto 0 -1px;height:1px;background:var(--rose);scale:0 1;transform-origin:left}
.stations a:is(:hover,:focus-visible):after {scale:1}
.stations a:is(:hover,:focus-visible) .stamp {transform:rotate(0) translateY(-3px)}
.stations a:is(:hover,:focus-visible) b {translate:3px -3px}
.address {font:italic clamp(13px,2.3cqw,16px) Georgia,serif;color:var(--mint)}
.stations strong {font-size:clamp(22px,2vw,32px);font-weight:400;letter-spacing:.08em}
.stations small {display:block;margin-top:10px;color:color-mix(in srgb,var(--poster-type) 77%,transparent);letter-spacing:.1em}
.address {margin-left:auto;text-align:right}
.stations b {font-size:28px;font-weight:400;color:var(--rose)}
@container (max-width:530px) {
  .stations a {display:grid;grid-template-columns:auto minmax(0,1fr) auto;row-gap:5px}
  .stamp {grid-row:1/3}
  .stations strong {font-size:clamp(16px,5.6cqw,22px)}
  .stations small {font-size:12px;margin-top:5px}
  .address {grid-column:2;margin-left:0;text-align:left}
  .stations b {grid-area:1/3}
}
@media(prefers-reduced-motion:no-preference) {
  .stations a:after,.stamp,.stations b {transition:scale .45s,translate .32s,transform .32s}
  .airmail g {animation:drift 5s ease-in-out infinite alternate}
  @keyframes drift {to {translate:-7px 5px}}
  .airmail path:first-child {animation:mail-trail 18s linear infinite}
  @keyframes mail-trail {to{stroke-dashoffset:-110}}
}
</style>
