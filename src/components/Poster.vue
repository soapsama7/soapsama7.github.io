<script>
let visited = false
</script>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { cover, asset, socials } from '../../data/cover'
import { themes, theme, chooseTheme } from '../composables/themes'
import { transparent } from '../composables/background'
import { quote, typeset } from '../utils/quotes'
defineEmits(['explore'])

const { lines, size } = typeset(quote || cover.quote) ?? { lines:[], size:'0' }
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
    <div class="proof" aria-hidden="true">
      <svg v-for="corner in 4" :key="corner" viewBox="0 0 32 32" fill="none" stroke="currentColor">
        <path d="M0 9.5h6m3.5-9.5v6M15 9.5h15M9.5 15v15"/>
      </svg>
    </div>
    <div v-if="cover.marginNote" class="margin-note" lang="ja" aria-hidden="true">{{cover.marginNote}}</div>
    <div class="inks" role="group" aria-label="主题与背景">
      <button v-for="item in themes" :key="item.id" :aria-label="item.name"
        :aria-pressed="theme.id===item.id" :style="{'--sample':item.swatch}"
        @click="chooseTheme(item)">
        <span>{{item.name}}</span>
      </button>
      <button class="background-toggle" aria-label="背景透明" :aria-pressed="transparent"
        @click="transparent=!transparent">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <path d="M12 3a9 9 0 0 0 0 18Z" fill="currentColor"/>
        </svg>
        <span>{{transparent ? '切换为不透明' : '切换为透明'}}</span>
      </button>
    </div>
    <div class="sky" ref="sky">
      <svg viewBox="0 0 1000 540" aria-hidden="true">
        <defs>
          <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.15" fill="var(--poster-paper)"/>
          </pattern>
          <pattern id="hatch" width="6" height="6" patternTransform="rotate(36)" patternUnits="userSpaceOnUse">
            <path d="M0 0V6" stroke="currentColor" stroke-width="2"/>
          </pattern>
          <path id="star" d="M0 -15Q1 -1 11 0Q1 1 0 15Q-1 1 -11 0Q-1 -1 0 -15"/>
        </defs>
        <circle class="rim" cx="500" cy="270" r="217" fill="none" stroke="var(--poster-accent)" stroke-opacity=".6"/>
        <circle cx="500" cy="270" r="209" fill="none" stroke="currentColor" stroke-dasharray="1 10" opacity=".65"/>
        <circle class="dial" cx="500" cy="270" r="226" fill="none" stroke="var(--poster-accent)" stroke-dasharray="1 38.445" stroke-width="9" opacity=".5"/>
        <g class="moon" transform="translate(99 0)" fill="var(--poster-moon)">
          <path id="crescent" d="M536 80a194 194 0 0 1 0 380A222 222 0 0 0 536 80"/>
          <use href="#crescent" x="8" y="1" fill="var(--poster-planet)" opacity=".3"/>
          <path fill="url(#dots)" opacity=".65" d="M536 80a194 194 0 0 1 0 380A208 208 0 0 0 536 80"/>
        </g>
        <g class="planet">
          <g class="bob">
            <circle cx="367" cy="113" r="40" fill="url(#hatch)"/>
            <circle cx="349" cy="98" r="39" fill="var(--poster-planet)"/>
            <circle cx="346" cy="96" r="39" fill="none" stroke="currentColor" stroke-opacity=".68"/>
            <path class="surface" d="M319 73a39 39 0 0 1 54-6l-59 48a39 39 0 0 1 5-42" fill="url(#dots)" opacity=".52"/>
            <g class="waves" fill="none" stroke="var(--poster-planet)">
              <circle cx="349" cy="98" r="42"/>
              <circle cx="349" cy="98" r="42"/>
            </g>
          </g>
        </g>
        <path id="caption-arc" d="M 282 270 A 218 218 0 0 1 718 270" fill="none" transform="translate(0 -37)"/>
        <text class="arc" lang="ja" fill="var(--poster-accent)" text-anchor="middle">
          <textPath href="#caption-arc" startOffset="50%">{{cover.arcCaption}}</textPath>
        </text>
        <g class="stars" fill="currentColor">
          <g transform="translate(242 162)"><use href="#star"/></g>
          <g transform="translate(806 377)"><use href="#star"/></g>
          <g transform="translate(595 45)"><use href="#star" fill="var(--poster-moon)"/></g>
          <g transform="translate(402 449)"><use href="#star" fill="var(--poster-accent)"/></g>
        </g>
        <g class="orbit">
          <g transform="rotate(-17 500 270)">
            <ellipse cx="500" cy="270" rx="455" ry="104" stroke="var(--poster-type)" fill="none" stroke-width="1" stroke-dasharray="5 7" opacity=".55"/>
            <circle class="satellite" r="8" fill="var(--poster-accent)"/>
            <circle class="satellite coral" r="6" fill="var(--poster-planet)"/>
          </g>
        </g>
        <g class="flight">
          <g transform="translate(809 105) rotate(-17)">
          <g class="plane">
            <path d="M-38 -20L52 -14L-20 0Z" fill="#fff4d1"/>
            <path d="M-20 0L52 -14L-16 25Z" fill="#4aa9a4"/>
            <path d="M-12 5L52 -14L9 28Z" fill="#fff4d1"/>
            <path d="M-16 25L-12 5L-3 15Z" fill="var(--poster-corner)"/>
          </g>
          </g>
        </g>
      </svg>
      <h1 :lang="/[ぁ-ヿ]/.test(lines.join('')) ? 'ja' : undefined" :style="{fontSize:size}">
        <span v-for="(line,i) in lines" :key="i" :style="{'--line': Math.min(i, 3)}">{{line}}</span>
      </h1>
    </div>
    <nav aria-label="外部链接">
      <a v-for="item in socials.filter(s => s.url)" :key="item.label" :href="item.url"
        target="_blank" rel="noopener noreferrer" :aria-label="item.label">
        <i aria-hidden="true" :style="{maskImage:'url(' + asset('images/logos/' + (item.icon || 'link') + '.svg') + ')'}"/>
        <span>{{item.label}} ↗</span>
      </a>
    </nav>
    <button class="explore" aria-label="向下浏览" @click="$emit('explore')"><span>↓</span></button>
  </main>
</template>

<style scoped>
.poster {position:absolute;inset:0;color:var(--poster-type);isolation:isolate;overflow:hidden}
.poster:before,.poster:after {content:"";position:absolute;pointer-events:none;z-index:-1}
.poster:before {inset:0;background:linear-gradient(116deg,var(--poster-corner) 0 7%,transparent 7.1% 92.9%,var(--poster-edge) 93%)}
.poster:after {inset:0;z-index:3;background:url('/images/cover/paper-grain.svg') repeat;opacity:.105}
.proof {position:absolute;inset:clamp(9px,1.35vmin,18px);outline:1px solid color-mix(in srgb,currentColor 38%,transparent);pointer-events:none;z-index:-1}
.proof svg {position:absolute;width:32px;height:32px;opacity:.85}
.proof svg:nth-child(odd) {left:-10px}
.proof svg:nth-child(even) {right:-10px;scale:-1 1}
.proof svg:nth-child(-n+2) {top:-10px}
.proof svg:nth-child(n+3) {bottom:-10px;transform:scaleY(-1)}



.margin-note,.inks {position:absolute;top:47%;transform:translateY(-50%);display:flex;align-items:center;gap:16px;writing-mode:vertical-rl}
.margin-note {left:4vw;font:500 13px var(--serif);letter-spacing:.5em;color:var(--poster-accent)}
.margin-note:before,.margin-note:after {content:'';height:34px;border-left:1px solid color-mix(in srgb,var(--poster-accent) 53%,transparent)}
.inks {right:calc(4vw - 10px);width:34px;gap:0;z-index:2}
.inks button {position:relative;width:34px;height:28px;padding:0;display:grid;place-items:center}
.inks button:before {content:'';width:15px;height:100%;background:var(--sample);box-shadow:inset 0 0 0 1px #17283d24}
.inks button[aria-pressed=true]:before {width:23px;outline:1px solid currentColor;outline-offset:2px}
.inks button[aria-pressed=true] {z-index:1}
.inks .background-toggle {margin-inline-start:12px;--sample:var(--poster-accent)}
.inks .background-toggle:before {content:none}
.background-toggle svg {width:21px;rotate:35deg}
.background-toggle[aria-pressed=false] circle {fill:currentColor}
@media(prefers-reduced-motion:no-preference) {
  .background-toggle svg {transition:rotate .3s ease}
  .background-toggle:hover svg {rotate:75deg}
}
.inks span {right:calc(100% + 5px);writing-mode:horizontal-tb;letter-spacing:.18em;border-left:4px solid var(--sample);translate:7px 0}
.inks button:is(:focus-visible,:active) span {opacity:1;translate:0}
.inks button:focus-visible:before {width:23px}
@media(hover:hover) {
  .inks button:hover span {opacity:1;translate:0}
  .inks button:hover:before {width:23px}
}
.inks:before,.inks:after {content:'';position:absolute;width:18px;height:18px;background:radial-gradient(circle,transparent 4px,currentColor 4.5px 5px,transparent 5.5px),linear-gradient(currentColor,currentColor) center/1px 100% no-repeat,linear-gradient(currentColor,currentColor) center/100% 1px no-repeat;opacity:.65}
.inks:before {bottom:calc(100% + 18px)}
.inks:after {top:calc(100% + 18px)}
.arc {font:500 16px var(--serif);letter-spacing:6px}
.sky {position:absolute;top:46.5%;left:50%;transform:translate(-50%,-50%);width:min(89vw,123vh,1340px);aspect-ratio:1000/540;container-type:inline-size;pointer-events:none}
svg {width:100%;height:100%;display:block}
h1 {margin:0;position:absolute;inset:0;display:grid;place-content:center;justify-items:start;transform:translateX(-2%) rotate(-6deg);
  font:500 6.85cqw/1.52 var(--serif);letter-spacing:.075em}
h1 span {position:relative;text-shadow:2px 2px var(--poster-paper),-1px -1px var(--poster-paper);white-space:nowrap}
h1 span:after {content:"";position:absolute;left:-.1em;right:.7em;bottom:.1em;height:1px;background:currentColor}
h1 span:last-child:not(:only-child) {padding-left:.88em}
h1 span:first-child:first-letter {color:var(--poster-type)}
h1 span:last-child:not(:only-child):after {left:1em;background:var(--poster-accent)}
nav {position:absolute;bottom:9%;left:50%;transform:translateX(-50%);display:flex;gap:22px;align-items:center}
nav:before,nav:after {content:'';width:clamp(35px,6vw,90px);border-top:1px solid color-mix(in srgb,var(--poster-accent) 47%,transparent)}
nav a {position:relative;padding:10px;display:block;isolation:isolate}
nav i {display:block;width:24px;height:24px;background:currentColor;mask: center / contain no-repeat}
.inks span,nav span {position:absolute;white-space:nowrap;font:12px/1.5 Arial,sans-serif;padding:4px 9px;background:var(--poster-type);color:var(--poster-paper);opacity:0;pointer-events:none}
nav span {bottom:calc(100% + 5px);left:50%;translate:-50% 6px;letter-spacing:.08em}
nav a:before {
  content:'';position:absolute;inset:0;z-index:-1;border-radius:50%;scale:0;
  background:color-mix(in srgb,var(--poster-swatch) 68%,var(--poster-paper))
}
nav a:is(:hover,:focus-visible) span {opacity:1;translate:-50% 0}
nav a:is(:hover,:focus-visible):before {scale:1}
.explore {position:absolute;bottom:2%;left:50%;translate:-50%;padding:6px 20px;color:var(--poster-accent);font-size:22px}
.explore:is(:hover,:focus-visible) {color:var(--poster-highlight)}
.explore:before,.explore:after {content:'';position:absolute;top:50%;height:1px;width:15px;background:currentColor;scale:0 1}
.explore:before {right:80%;transform-origin:right}
.explore:after {left:80%;transform-origin:left}
.explore:is(:hover,:focus-visible):before,.explore:is(:hover,:focus-visible):after {scale:1}
.poster :is(button,a):focus-visible {outline:2px solid var(--poster-highlight);outline-offset:3px}
.poster :is(button,a):active {scale:.88}
@media(prefers-reduced-motion:no-preference){
  .poster {--spring:cubic-bezier(.22,1.65,.4,1)}
  .poster :is(button,a) {transition:scale .34s var(--spring),color .2s}
  .poster :is(button,a):active {transition:scale .07s ease-out}
  .inks button:before {transition:width .28s var(--spring),height .28s var(--spring)}
  .inks span,nav span {transition:opacity .16s,translate .24s ease-out}
  nav a:before {transition:scale .32s cubic-bezier(.22,.75,.25,1)}
  .explore:before,.explore:after {transition:scale .32s var(--spring)}
  .explore span {display:block;animation:hint 2.5s ease-in-out infinite}
  @keyframes hint {50%{transform:translateY(4px)}}
}
.satellite {
  offset-path:path("M45 270a455 104 0 1 1 910 0a455 104 0 1 1 -910 0Z");
  offset-distance:4%;
}
.coral {offset-distance:56%}
.waves {display:none}
@media(prefers-reduced-motion:no-preference){
  .sky {--dx:0px;--dy:0px}
  .sky svg,.stars,.flight,.orbit,.planet {
    transform:translate(calc(var(--dx) * var(--depth)),calc(var(--dy) * var(--depth)));
    transition:transform .65s cubic-bezier(.2,.7,.25,1)
  }
  .sky svg {--depth:3}
  .stars {--depth:21}
  .flight {--depth:15}
  .orbit {--depth:7}
  .planet {--depth:-14}
  .bob {animation:bob 6s ease-in-out infinite}
  .surface {transform-origin:349px 98px;animation:turn 32s linear infinite}
  .dial {transform-origin:500px 270px;animation:turn 96s linear infinite reverse}
  :global(.stage:has(.music[data-playing]) .poster .waves) {display:inline}
  .waves circle {transform-origin:349px 98px;animation:pulse 1.8s ease-out infinite}
  .waves circle+circle {animation-delay:-.9s}
  @keyframes pulse {from{opacity:.8}to{opacity:0;transform:scale(1.6)}}
  @keyframes turn {to{transform:rotate(360deg)}}
  @keyframes bob {
    0%,100% {transform:translate(-3px,8px)}
    50% {transform:translate(4px,-10px)}
  }
  .satellite {animation:revolve 84s linear -3.36s infinite}
  .coral {animation-duration:112s;animation-delay:-62.72s}
  .stars use {animation:glint 6s ease-in-out infinite;transform-origin:0 0}
  .stars g:nth-child(2) use {animation-delay:-3s}
  .stars g:nth-child(3) use {animation-delay:-1.5s}
  .stars g:nth-child(4) use {animation-delay:-4.5s}
  .plane {animation:float 4s ease-in-out infinite alternate}
  .orbit ellipse {animation:drift 16s linear infinite}
  /* 入场用独立的 scale / translate，保留 SVG 定位和指针视差。 */
  .intro {animation:paper-in .32s ease-out backwards}
  .intro:before {animation:corners .48s ease-out backwards}
  .intro .proof {animation:frame-in .55s .05s ease-out backwards}
  .intro .rim {animation:draw-ring .72s .14s ease-out backwards}
  .intro .dial {animation:turn 96s linear infinite reverse, ink-in .5s .25s backwards}
  .intro .sky svg>circle:nth-of-type(2),.intro .arc {animation:ink-in .42s .32s backwards}
  .intro .planet,.intro .moon,.intro .stars {
    transform-box:fill-box;transform-origin:center;
    animation:stamp .52s .23s cubic-bezier(.2,.8,.28,1.22) backwards
  }
  .intro .moon {animation-delay:.32s}
  .intro .stars {animation-delay:.48s}
  .intro .flight>g {animation:arrive .94s .23s cubic-bezier(.24,.75,.32,1) backwards}
  .intro .orbit {animation:trace .86s .22s ease-out backwards}
  .intro h1 span {animation:unfold .56s calc(.4s + var(--line) * .13s) ease-out backwards}
  .intro .margin-note,.intro .inks {animation:ink-in .35s .72s backwards}
  .intro .inks button {animation:stamp .32s .74s ease-out backwards}
  .intro .inks button:nth-child(2) {animation-delay:.79s}
  .intro .inks button:nth-child(3) {animation-delay:.84s}
  .intro .inks button:nth-child(4) {animation-delay:.89s}
  .intro .inks button:nth-child(5) {animation-delay:.94s}
  :global(.stage:has(.poster.intro) > .music) {animation:rise .4s .7s ease-out backwards}
  .intro nav a {animation:rise .38s .8s ease-out backwards}
  .intro nav a:nth-child(2) {animation-delay:.88s}
  .intro nav a:nth-child(3) {animation-delay:.96s}
  .intro .explore span {animation:rise .3s 1.1s backwards,hint 2.5s 1.4s ease-in-out infinite}
  @keyframes paper-in {from{background-color:color-mix(in srgb,var(--poster-paper) 78%,var(--poster-type))}}
  @keyframes corners {from{scale:1.35;opacity:0}}
  @keyframes frame-in {from{clip-path:inset(-12px 50%)}to{clip-path:inset(-12px)}}
  @keyframes draw-ring {from{stroke-dasharray:0 1364}to{stroke-dasharray:1364 1364}}
  @keyframes ink-in {from{opacity:0}}
  @keyframes stamp {from{opacity:0;scale:.55}}
  @keyframes revolve {
    from {offset-distance:0%}
    4%,25%,56%,76% {opacity:1}
    9%,19%,62%,71% {opacity:.36}
    to {offset-distance:100%}
  }
  @keyframes glint {
    0%,60%,100% {opacity:.64;transform:scale(.85)}
    72% {opacity:1;transform:scale(1.45) rotate(12deg)}
    86% {opacity:.9;transform:scale(1)}
  }
  @keyframes trace {from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
  @keyframes arrive {
    0% {transform:translate(460px,220px) rotate(-26deg);opacity:0}
    55% {transform:translate(744px,109px) rotate(-7deg);opacity:1}
    100% {transform:translate(809px,105px) rotate(-17deg)}
  }
  @keyframes rise {from{opacity:0;transform:translateY(8px)}}
  @keyframes float {to{transform:translate(5px,-8px) rotate(4deg)}}
  @keyframes drift {to{stroke-dashoffset:-240}}
  @keyframes unfold {
    from{clip-path:inset(-10% 100% -10% -5%);translate:0 .22em;opacity:0}
    to{clip-path:inset(-10% -5%);translate:0 0;opacity:1}
  }
}
@media(max-aspect-ratio:4/5) {
  .arc {font-size:21px;letter-spacing:4px}
  .sky {width:min(128vw,106dvh);top:51%}
  .margin-note {display:none}

  nav {gap:12px}
  .poster:before {background:linear-gradient(128deg,var(--poster-corner) 0 6%,transparent 6.1% 93.9%,var(--poster-edge) 94%)}
}

@media(max-height:520px) and (min-width:541px) {
  .sky {width:min(108dvh,96vw);top:51%}
  .margin-note {display:none}
  nav {bottom:2%}
  .explore {left:auto;right:3%}

}
@media(max-aspect-ratio:4/5),(max-width:540px){
  .inks {writing-mode:horizontal-tb;right:50%;top:max(108px,20%);transform:translate(50%,-50%);width:auto}
  .inks button {height:44px;width:min(11vw,44px)}
  .inks button:before {height:14px;width:100%}
  .inks button:is([aria-pressed=true],:focus-visible):before {height:20px;width:100%}
  @media(hover:hover) {
    .inks button:hover:before {height:20px;width:100%}
  }
  .inks span {right:auto;top:100%;translate:0 -6px}
  .inks:before,.inks:after {top:50%;bottom:auto;transform:translateY(-50%)}
  .inks:before {right:calc(100% + 12px)}
  .inks:after {left:calc(100% + 12px)}
}
@media(pointer:coarse) {
  .explore {min-height:44px;bottom:max(1%,env(safe-area-inset-bottom))}
  nav a:not(:active,:focus-visible):before {scale:0}
  nav a:not(:active,:focus-visible) span,.inks button:not(:active,:focus-visible) span {opacity:0}
  .inks button:active span {opacity:1}
}
@media(max-width:540px) {
  nav {bottom:max(10%,55px);gap:clamp(6px,3vw,14px)}
  .inks button:hover:not([aria-pressed=true]):before {height:14px}
}
@media(max-height:520px) and (min-width:541px) and (pointer:coarse) {
  .inks button {height:clamp(30px,10dvh,42px);width:44px}
  .inks {top:50%}
}
</style>
