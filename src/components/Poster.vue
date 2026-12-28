<script>
let visited = false
</script>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { cover, asset, socials } from '../../data/cover'
import WindCover from './WindCover.vue'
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
      <WindCover/>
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
.poster:after {content:'';position:absolute;pointer-events:none;inset:0;z-index:3;background:url('/images/cover/paper-grain.svg') repeat;opacity:.058}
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
@media(prefers-reduced-motion:no-preference){
  .sky {--dx:0px;--dy:0px}
  .intro {animation:paper-in .32s ease-out backwards}
  .intro .proof {animation:frame-in .55s .05s ease-out backwards}
  .intro h1 span {animation:unfold .56s calc(.4s + var(--line) * .13s) ease-out backwards}
  .intro .margin-note,.intro .inks {animation:ink-in .35s .72s backwards}
  .intro .inks button {animation:stamp .32s .74s ease-out backwards}
  .intro .inks button:nth-child(2) {animation-delay:.79s}
  .intro .inks button:nth-child(3) {animation-delay:.84s}
  .intro .inks button:nth-child(4) {animation-delay:.89s}
  :global(.stage:has(.poster.intro) > .music) {animation:rise .4s .7s ease-out backwards}
  .intro nav a {animation:rise .38s .8s ease-out backwards}
  .intro nav a:nth-child(2) {animation-delay:.88s}
  .intro nav a:nth-child(3) {animation-delay:.96s}
  .intro .explore span {animation:rise .3s 1.1s backwards,hint 2.5s 1.4s ease-in-out infinite}
  @keyframes paper-in {from{background-color:color-mix(in srgb,var(--poster-paper) 78%,var(--poster-type))}}
  @keyframes frame-in {from{clip-path:inset(-12px 50%)}to{clip-path:inset(-12px)}}
  @keyframes ink-in {from{opacity:0}}
  @keyframes stamp {from{opacity:0;scale:.55}}
  @keyframes rise {from{opacity:0;transform:translateY(8px)}}
  @keyframes unfold {
    from{clip-path:inset(-10% 100% -10% -5%);translate:0 .22em;opacity:0}
    to{clip-path:inset(-10% -5%);translate:0 0;opacity:1}
  }
}
@media(max-aspect-ratio:4/5) {
  .sky {width:min(128vw,106dvh);top:51%}
  .margin-note {display:none}

  nav {gap:12px}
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
