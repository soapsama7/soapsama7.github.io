<script setup>
defineProps({ active: Boolean })
defineEmits(['back'])
const labUrl = import.meta.env.DEV ? 'https://soapsama7.github.io/lab/' : '/lab/'
</script>

<template>
  <section class="lab" :class="{active}" aria-label="实验室">
    <a :href="labUrl" target="_blank" rel="noopener">
      <svg viewBox="0 0 280 210" fill="none" aria-hidden="true">
        <g stroke="currentColor" opacity=".48">
          <circle cx="140" cy="105" r="91" stroke-dasharray="1 5"/>
          <ellipse cx="140" cy="105" rx="137" ry="45" transform="rotate(-19 140 105)"/>
          <path d="M140 7v14m0 168v14M42 105h14m168 0h14"/>
        </g>
        <circle cx="49" cy="105" r="6" fill="var(--poster-corner)"/>
        <path fill="var(--poster-moon)" d="M207 17Q208 32 222 33Q208 34 207 49Q206 34 192 33Q206 32 207 17"/>
        <g stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
          <path fill="var(--poster-paper)" d="M124 58v32l-37 63q-7 14 10 14h86q17 0 10-14l-37-63V58Z"/>
          <rect x="118" y="49" width="44" height="9" rx="4" fill="var(--poster-paper)"/>
          <path d="M125 73h9m-9 8h5m-5 8h9"/>
        </g>
        <path class="liquid" fill="var(--poster-corner)" d="M115 118Q130 110 143 118T166 118L187 155Q190 161 182 161H98Q90 161 93 155Z"/>
        <g class="bubbles" fill="var(--poster-highlight)">
          <circle cx="143" cy="105" r="4"/><circle cx="151" cy="133" r="3"/>
          <circle cx="126" cy="147" r="5"/><circle cx="147" cy="34" r="3"/>
        </g>
      </svg>
      <h2>Laboratory<span>.</span></h2>
      <span class="enter">进入实验室　↗</span>
    </a>
    <button @click="$emit('back')">返回上一页　↑</button>
  </section>
</template>

<style scoped>
.lab {
  position:relative;height:100%;display:grid;place-items:center;isolation:isolate;
  background:color-mix(in srgb,var(--poster-paper) 87%,transparent)
}
.lab::before {
  content:'';position:absolute;inset:0;z-index:-1;opacity:.14;
  background:linear-gradient(var(--poster-accent) 1px,transparent 1px),
    linear-gradient(90deg,var(--poster-accent) 1px,transparent 1px);
  background-size:32px 32px;background-position:center;
  mask-image:radial-gradient(ellipse 55% 64%,black,transparent)
}
a {display:grid;justify-items:center;color:inherit;text-decoration:none;padding:10px}
svg {width:min(62vw,34vh,282px);color:var(--poster-accent)}
h2 {margin:.18em 0 .48em;font:normal clamp(38px,6.2vw,83px)/1.2 Georgia,serif;letter-spacing:-.045em}
h2 span,.enter {color:var(--poster-highlight)}
.enter {letter-spacing:.18em;padding:6px 0;border-bottom:1px solid}
button {position:absolute;bottom:max(12px,3vh,env(safe-area-inset-bottom));font-size:14px;color:var(--poster-accent);padding:12px}
button:hover {color:var(--poster-highlight)}
@media(max-height:520px) {
  svg {width:28vh}
  h2 {font-size:9vh}
  button {bottom:0}
}
@media(prefers-reduced-motion:no-preference) {
  .lab::before,a {opacity:0;transition:opacity .65s}
  .active::before {opacity:.14}
  .active a {opacity:1}
  svg {transform:translateY(24px) scale(.88);transition:transform .8s}
  .active svg {transform:none}
  .active .bubbles circle {animation:rise 3.6s ease-in-out infinite}
  .bubbles circle:nth-child(even) {animation-delay:-1.7s}
  .liquid {transform-origin:140px 140px;transition:transform .4s}
  a:is(:hover,:focus-visible) .liquid {transform:rotate(-3deg)}
  @keyframes rise {0%,100%{opacity:0} 45%{opacity:1} 100%{transform:translateY(-18px)}}
}
</style>
