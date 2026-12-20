<script>
let visited = false
</script>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { cover, asset, socials } from '../../data/cover'
defineEmits(['explore'])

const lines = cover.quote.replace(/、(?!\n)/, '、\n').split('\n')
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
</script>

<template>
  <main class="poster" :class="{intro}">
    <img v-if="cover.posterImage" class="poster-art" :src="asset(cover.posterImage)" alt="">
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
    <nav aria-label="外部链接">
      <a v-for="item in socials.filter(s => s.url)" :key="item.label" :href="item.url"
        target="_blank" rel="noopener noreferrer" :aria-label="item.label">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path v-if="item.icon==='github'" fill="currentColor" d="M12 .8a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.14c-3.21.7-3.89-1.36-3.89-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.7 0-1.27.45-2.3 1.19-3.11-.12-.29-.52-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.76 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.11 3.06.74.81 1.19 1.84 1.19 3.11 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.07.78 2.16v3.13c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .8Z"/>
          <g v-else fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2">
            <g v-if="item.icon==='bilibili'"><rect x="2" y="6" width="20" height="15" rx="4"/><path d="m7 2 4 4m6-4-4 4M8 12v3m8-3v3"/></g>
            <path v-else-if="item.icon==='music'" d="M9 17V6l12-3v11M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 14a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0"/>
            <path v-else d="M4 20 20 4M5 4h15v15"/>
          </g>
        </svg>
        <span>{{item.label}} ↗</span>
      </a>
    </nav>
    <button class="explore" aria-label="向下浏览" @click="$emit('explore')">↓</button>
  </main>
</template>

<style scoped>
.poster {position:absolute;inset:0;background:#233858;color:#fff2cc;isolation:isolate;overflow:hidden}
.poster:before,.poster:after {content:"";position:absolute;pointer-events:none;z-index:-1}
.poster:before {inset:0;background:linear-gradient(116deg,#c45c66 0 7%,transparent 7.1% 92.9%,#bdca6b 93%)}
.poster:after {inset:1.35vmin;border:1px solid #fff2cc99}
.poster-art {position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.25;z-index:-2}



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
nav {position:absolute;bottom:9%;left:50%;transform:translateX(-50%);display:flex;gap:22px;align-items:center}
nav:before,nav:after {content:'';width:clamp(35px,6vw,90px);border-top:1px solid #86cec479}
nav a {position:relative;padding:10px;display:block}
nav svg {width:24px;height:24px}
nav span {position:absolute;bottom:100%;left:50%;translate:-50% 4px;white-space:nowrap;font:12px Arial,sans-serif;letter-spacing:.08em;opacity:0;pointer-events:none}
nav a:is(:hover,:focus-visible) {color:#86cec4}
nav a:is(:hover,:focus-visible) span {opacity:1;translate:-50% 0}
nav a:is(:hover,:focus-visible) svg {transform:translateY(-3px) rotate(-7deg)}
.explore {position:absolute;bottom:2%;left:50%;translate:-50%;padding:6px 20px;color:#86cec4;font-size:22px}
.explore:hover {color:#fff2cc}
@media(prefers-reduced-motion:no-preference){
  nav a span,nav a svg {transition:.25s}
  .explore {animation:hint 2.5s ease-in-out infinite}
  @keyframes hint {50%{transform:translateY(4px)}}
}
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

  nav {gap:12px}
  .poster:before {background:linear-gradient(128deg,#c45c66 0 6%,transparent 6.1% 93.9%,#bdca6b 94%)}
}

@media(max-height:520px) and (min-width:541px) {
  .sky {width:min(95vh,96vw);top:48%}
  .margin-note,.inks {display:none}
  nav {bottom:2%}
  .explore {left:auto;right:3%}

}
</style>
