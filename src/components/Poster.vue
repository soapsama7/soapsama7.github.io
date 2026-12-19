<script setup>
import { cover, asset } from '../../data/cover'
import { contents } from '../../data/structure'

const lines = cover.quote.replace(/、(?!\n)/, '、\n').split('\n')
const links = contents.filter(item => item.tab)
</script>

<template>
  <main class="poster">
    <img v-if="cover.posterImage" class="poster-art" :src="asset(cover.posterImage)" alt="">
    <RouterLink to="/contents" class="index" aria-label="全部栏目">目次 <i/></RouterLink>
    <div class="sky">
      <svg viewBox="0 0 1000 540" aria-hidden="true">
        <defs>
          <pattern id="hatch" width="6" height="6" patternTransform="rotate(36)" patternUnits="userSpaceOnUse">
            <path d="M0 0V6" stroke="currentColor" stroke-width="2"/>
          </pattern>
          <path id="star" d="M0 -15Q1 -1 11 0Q1 1 0 15Q-1 1 -11 0Q-1 -1 0 -15"/>
        </defs>
        <circle cx="500" cy="270" r="217" fill="none" stroke="#6ebeb6" stroke-opacity=".6"/>
        <circle cx="500" cy="270" r="209" fill="none" stroke="currentColor" stroke-dasharray="1 10" opacity=".65"/>
        <path transform="translate(85 0)" fill="#e7c577" d="M536 80a194 194 0 0 1 0 380A222 222 0 0 0 536 80"/>
        <circle cx="367" cy="113" r="40" fill="url(#hatch)"/>
        <circle cx="355" cy="103" r="34" fill="#cf636a"/>
        <g fill="currentColor">
          <use href="#star" x="242" y="162"/>
          <use href="#star" x="755" y="377"/>
          <use href="#star" x="565" y="47" fill="#e7c577"/>
          <use href="#star" x="402" y="449" fill="#6ebeb6"/>
        </g>
        <g class="orbit">
          <ellipse cx="500" cy="270" rx="455" ry="104" transform="rotate(-17 500 270)" stroke="#f8eed1" fill="none" stroke-width="1" stroke-dasharray="5 7" opacity=".55"/>
          <circle cx="98" cy="344" r="8" fill="#64bdb5"/>
          <circle cx="843" cy="231" r="6" fill="#cf636a"/>
        </g>
        <g transform="translate(809 105) rotate(-17)">
          <g class="plane">
            <path d="M-38 -20L52 -14L-20 0Z" fill="#fff4d1"/>
            <path d="M-20 0L52 -14L-16 25Z" fill="#4aa9a4"/>
            <path d="M-12 5L52 -14L9 28Z" fill="#fff4d1"/>
            <path d="M-16 25L-12 5L-3 15Z" fill="#c45c66"/>
          </g>
        </g>
      </svg>
      <h1 lang="ja">
        <span v-for="(line,i) in lines" :key="i">{{line}}</span>
      </h1>
    </div>
    <nav aria-label="主要栏目">
      <RouterLink v-for="(item,i) in links" :key="item.path" :to="item.path">
        <small>{{String(i+1).padStart(2,'0')}}</small>{{item.title}}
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
.sky {position:absolute;top:48%;left:50%;transform:translate(-50%,-50%);width:min(88vw,128vh,1340px);aspect-ratio:1000/540;container-type:inline-size}
svg {width:100%;height:100%;display:block}
h1 {margin:0;position:absolute;inset:0;display:grid;place-content:center;justify-items:start;transform:translateX(-2%) rotate(-6deg);
  font:400 6.65cqw/1.55 "Yu Mincho","Hiragino Mincho ProN","Noto Serif JP","Songti SC",var(--serif);letter-spacing:.09em}
h1 span {position:relative;text-shadow:2px 2px #233858,-1px -1px #233858}
h1 span:after {content:"";position:absolute;left:-.1em;right:.7em;bottom:.1em;height:1px;background:currentColor}
h1 span:last-child {padding-left:1.05em}
h1 span:first-child:first-letter {color:#ffe8a9}
h1 span:last-child:after {left:1em;background:#73c7bb}
nav {position:absolute;bottom:8%;left:50%;transform:translateX(-50%);display:flex;justify-content:center;gap:clamp(24px,6vw,110px);width:88%;flex-wrap:wrap}
nav a {font-size:clamp(17px,1.6vw,24px);letter-spacing:.26em;position:relative;padding:.5em 0}
small {font:italic .7em Georgia,serif;letter-spacing:.08em;color:#86cec4;margin-right:12px}
nav a:after {content:"";position:absolute;bottom:0;left:0;right:.2em;height:2px;background:#da7779;transform:scaleX(0);transform-origin:left;transition:transform .28s}
nav a:hover:after,nav a:focus-visible:after {transform:scaleX(1)}
@media(prefers-reduced-motion:no-preference){
  .plane {animation:float 4s ease-in-out infinite alternate}
  .orbit ellipse {animation:drift 60s linear infinite}
  h1 span {animation:unfold .75s ease-out both}
  h1 span+span {animation-delay:.15s}
  @keyframes float {to{transform:translate(5px,-8px) rotate(4deg)}}
  @keyframes drift {to{stroke-dashoffset:-240}}
  @keyframes unfold {from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0)}}
}
@media(max-aspect-ratio:4/5) {
  .sky {width:126vw}
  .index {top:13vh;right:6vw;font-size:14px}
  nav {bottom:12%;gap:6vw}
  nav a {letter-spacing:.12em}
  small {display:block;margin:0 0 5px}
  .poster:before {background:linear-gradient(128deg,#c45c66 0 6%,transparent 6.1% 93.9%,#bdca6b 94%)}
}
@media(max-height:520px) {
  .sky {width:111vh;top:51%}
  nav {bottom:3%}
  .index {top:4vh}
}
</style>
