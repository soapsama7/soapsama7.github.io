<script>
let visited = false
</script>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { cover, asset } from '../../data/cover'
import { contents } from '../../data/structure'

const lines = cover.quote.replace(/、(?!\n)/, '、\n').split('\n')
const links = contents.filter(item => item.tab)
const intro = !visited
const sky = ref(null)
const motion = window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)')
function tilt(event) {
  if (!motion.matches || event.pointerType !== 'mouse') return
  sky.value.style.setProperty('--dx', (event.clientX / window.innerWidth * 2 - 1) + 'px')
  sky.value.style.setProperty('--dy', (event.clientY / window.innerHeight * 2 - 1) + 'px')
}
function center() {
  sky.value.style.removeProperty('--dx')
  sky.value.style.removeProperty('--dy')
}
onMounted(() => {
  visited = true
  window.addEventListener('pointermove', tilt)
  document.documentElement.addEventListener('pointerleave', center)
})
onUnmounted(() => {
  window.removeEventListener('pointermove', tilt)
  document.documentElement.removeEventListener('pointerleave', center)
})
const captions = { '/shelf': 'Articles', '/gallery': 'Gallery', '/friends': 'Friends' }
</script>

<template>
  <main class="poster" :class="{intro}">
    <img v-if="cover.posterImage" class="poster-art" :src="asset(cover.posterImage)" alt="">
    <RouterLink to="/contents" class="index" aria-label="全部栏目">目次 <i/></RouterLink>
    <div class="margin-note" aria-hidden="true">Night Journal</div>
    <div class="inks" aria-hidden="true"></div>
    <div class="sky" ref="sky">
      <svg viewBox="0 0 1000 540" aria-hidden="true">
        <defs>
          <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.15" fill="#233858"/>
          </pattern>
          <pattern id="hatch" width="6" height="6" patternTransform="rotate(36)" patternUnits="userSpaceOnUse">
            <path d="M0 0V6" stroke="currentColor" stroke-width="2"/>
          </pattern>
          <path id="star" d="M0 -15Q1 -1 11 0Q1 1 0 15Q-1 1 -11 0Q-1 -1 0 -15"/>
        </defs>
        <circle cx="500" cy="270" r="217" fill="none" stroke="#6ebeb6" stroke-opacity=".6"/>
        <circle cx="500" cy="270" r="209" fill="none" stroke="currentColor" stroke-dasharray="1 10" opacity=".65"/>
        <circle cx="500" cy="270" r="226" fill="none" stroke="#86cec4" stroke-dasharray="1 38.445" stroke-width="9" opacity=".5"/>
        <g transform="translate(99 0)" fill="#edcb7d">
          <path id="crescent" d="M536 80a194 194 0 0 1 0 380A222 222 0 0 0 536 80"/>
          <use href="#crescent" x="8" y="1" fill="#cf636a" opacity=".3"/>
          <path fill="url(#dots)" opacity=".65" d="M536 80a194 194 0 0 1 0 380A208 208 0 0 0 536 80"/>
        </g>
        <circle cx="367" cy="113" r="40" fill="url(#hatch)"/>
        <circle cx="349" cy="98" r="39" fill="#cf636a"/>
        <path id="caption-arc" d="M 282 270 A 218 218 0 0 1 718 270" fill="none" transform="translate(0 -37)"/>
        <text class="arc" fill="#97d6c9"><textPath href="#caption-arc" startOffset="34%">BEFORE DAWN</textPath></text>
        <g class="stars" fill="currentColor">
          <g transform="translate(242 162)"><use href="#star"/></g>
          <g transform="translate(806 377)"><use href="#star"/></g>
          <g transform="translate(595 45)"><use href="#star" fill="#e7c577"/></g>
          <g transform="translate(402 449)"><use href="#star" fill="#6ebeb6"/></g>
        </g>
        <g class="orbit">
          <g transform="rotate(-17 500 270)">
            <ellipse cx="500" cy="270" rx="455" ry="104" stroke="#f8eed1" fill="none" stroke-width="1" stroke-dasharray="5 7" opacity=".55"/>
            <circle class="satellite" r="8" fill="#64bdb5"/>
            <circle class="satellite coral" r="6" fill="#cf636a"/>
          </g>
        </g>
        <g class="flight">
          <g transform="translate(809 105) rotate(-17)">
          <g class="plane">
            <path d="M-38 -20L52 -14L-20 0Z" fill="#fff4d1"/>
            <path d="M-20 0L52 -14L-16 25Z" fill="#4aa9a4"/>
            <path d="M-12 5L52 -14L9 28Z" fill="#fff4d1"/>
            <path d="M-16 25L-12 5L-3 15Z" fill="#c45c66"/>
          </g>
          </g>
        </g>
      </svg>
      <h1 lang="ja">
        <span v-for="(line,i) in lines" :key="i">{{line}}</span>
      </h1>
    </div>
    <nav aria-label="主要栏目">
      <RouterLink v-for="(item,i) in links" :key="item.path" :to="item.path">
        <small aria-hidden="true">{{String(i+1).padStart(2,'0')}}</small>{{item.title}}
        <em aria-hidden="true">{{item.caption || captions[item.path]}}</em>
      </RouterLink>
    </nav>
  </main>
</template>

<style scoped>
.poster {position:absolute;inset:0;background:#233858;color:#fff2cc;isolation:isolate;overflow:hidden}
.poster:before,.poster:after {content:"";position:absolute;pointer-events:none;z-index:-1}
.poster:before {inset:0;background:linear-gradient(116deg,#c45c66 0 7%,transparent 7.1% 92.9%,#bdca6b 93%)}
.poster:after {inset:1.35vmin;border:1px solid #fff2cc99}
.poster-art {position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.25;z-index:-2}
.index {position:absolute;display:flex;gap:16px;align-items:center;right:4vw;top:5vh;font-size:16px;letter-spacing:.24em;padding:8px}
.index i {width:32px;height:11px;border-block:1px solid;transition:transform .25s}
.index:hover i {transform:rotate(-15deg)}
.margin-note,.inks {position:absolute;top:47%;transform:translateY(-50%);display:flex;align-items:center;gap:16px;writing-mode:vertical-rl}
.margin-note {left:4vw;font:500 10px Arial,sans-serif;text-transform:uppercase;letter-spacing:.34em;color:#9fd3c8}
.margin-note:before,.margin-note:after {content:'';height:34px;border-left:1px solid #86cec488}
.inks {right:4vw;width:10px;height:58px;background:linear-gradient(#fff2cc 25%,#edcb7d 25% 50%,#cf636a 50% 75%,#86cec4 75%)}
.inks:before,.inks:after {content:'';position:absolute;width:14px;height:14px;background:linear-gradient(currentColor,currentColor) center/1px 100% no-repeat,linear-gradient(currentColor,currentColor) center/100% 1px no-repeat;opacity:.65}
.inks:before {bottom:calc(100% + 18px)}
.inks:after {top:calc(100% + 18px)}
.arc {font:500 14px Arial,sans-serif;letter-spacing:5px}
.sky {position:absolute;top:46.5%;left:50%;transform:translate(-50%,-50%);width:min(89vw,123vh,1340px);aspect-ratio:1000/540;container-type:inline-size;pointer-events:none}
svg {width:100%;height:100%;display:block}
h1 {margin:0;position:absolute;inset:0;display:grid;place-content:center;justify-items:start;transform:translateX(-2%) rotate(-6deg);
  font:500 6.85cqw/1.52 var(--serif);letter-spacing:.075em}
h1 span {position:relative;text-shadow:2px 2px #233858,-1px -1px #233858;white-space:nowrap}
h1 span:after {content:"";position:absolute;left:-.1em;right:.7em;bottom:.1em;height:1px;background:currentColor}
h1 span:last-child {padding-left:.88em}
h1 span:first-child:first-letter {color:#ffe8a9}
h1 span:last-child:after {left:1em;background:#73c7bb}
nav {position:absolute;bottom:7%;left:50%;transform:translateX(-50%);display:flex;justify-content:center;gap:clamp(24px,6vw,110px);width:88%;flex-wrap:wrap}
nav a {display:grid;grid-template-columns:auto 1fr;align-items:baseline;font-size:clamp(18px,1.6vw,24px);letter-spacing:.26em;position:relative;padding:.5em 0}
small {font:italic .72em Georgia,serif;letter-spacing:.06em;color:#86cec4;margin-right:12px}
em {grid-column:2;font:10px Arial,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:#aed2cf;margin-top:6px}
nav a:after {content:"";position:absolute;bottom:0;left:0;right:.2em;height:2px;background:#da7779;transform:scaleX(0);transform-origin:left;transition:transform .28s}
nav a:hover:after,nav a:focus-visible:after {transform:scaleX(1)}
.satellite {
  offset-path:path("M45 270a455 104 0 1 1 910 0a455 104 0 1 1 -910 0Z");
  offset-distance:4%;
}
.coral {offset-distance:56%}
@media(prefers-reduced-motion:no-preference){
  .sky {--dx:0px;--dy:0px}
  .sky svg,.stars,.flight,.orbit {
    transform:translate(calc(var(--dx) * var(--depth)),calc(var(--dy) * var(--depth)));
    transition:transform .65s cubic-bezier(.2,.7,.25,1)
  }
  .sky svg {--depth:3}
  .stars {--depth:13}
  .flight {--depth:10}
  .orbit {--depth:5}
  .satellite {animation:revolve 84s linear -3.36s infinite}
  .coral {animation-duration:112s;animation-delay:-62.72s}
  .stars use {animation:glint 6s ease-in-out infinite;transform-origin:0 0}
  .stars g:nth-child(2) use {animation-delay:-3s}
  .stars g:nth-child(3) use {animation-delay:-1.5s}
  .stars g:nth-child(4) use {animation-delay:-4.5s}
  .plane {animation:float 4s ease-in-out infinite alternate}
  .orbit ellipse {animation:drift 60s linear infinite}
  .intro .flight>g {animation:arrive 1.2s cubic-bezier(.24,.75,.32,1) both}
  .intro .orbit {animation:trace 1.1s ease-out both}
  .intro h1 span {animation:unfold .75s ease-out both}
  .intro h1 span+span {animation-delay:.15s}
  .intro nav a {animation:rise .52s .5s ease-out backwards}
  .intro nav a:nth-child(2) {animation-delay:.58s}
  .intro nav a:nth-child(3) {animation-delay:.66s}
  @keyframes revolve {
    from {offset-distance:0%}
    4%,25%,56%,76% {opacity:1}
    9%,19%,62%,71% {opacity:.36}
    to {offset-distance:100%}
  }
  @keyframes glint {0%,70%,100%{opacity:.84}85%{opacity:1;transform:scale(1.25)}}
  @keyframes trace {from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
  @keyframes arrive {
    0% {transform:translate(460px,220px) rotate(-26deg);opacity:0}
    55% {transform:translate(744px,109px) rotate(-7deg);opacity:1}
    100% {transform:translate(809px,105px) rotate(-17deg)}
  }
  @keyframes rise {from{opacity:0;transform:translateY(8px)}}
  @keyframes float {to{transform:translate(5px,-8px) rotate(4deg)}}
  @keyframes drift {to{stroke-dashoffset:-240}}
  @keyframes unfold {from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
}
@media(max-aspect-ratio:4/5) {
  .arc {font-size:17px;letter-spacing:4px}
  .sky {width:min(121vw,112vh);top:49%}
  .margin-note,.inks {display:none}
  .index {top:13vh;right:6vw;font-size:14px}
  nav {bottom:10%;gap:9vw}
  nav a {display:flex;flex-direction:column;align-items:center;letter-spacing:.12em}
  small {margin:0 0 5px}
  em {font-size:9px}
  .poster:before {background:linear-gradient(128deg,#c45c66 0 6%,transparent 6.1% 93.9%,#bdca6b 94%)}
}
@media(max-width:540px) {
  .index {top:max(82px,12vh)}
}
@media(max-height:520px) and (min-width:541px) {
  .sky {width:min(95vh,96vw);top:48%}
  em,.margin-note,.inks {display:none}
  nav {bottom:3%}
  .index {top:4vh}
}
</style>
