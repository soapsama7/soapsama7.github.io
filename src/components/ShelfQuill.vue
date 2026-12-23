<template>
  <svg class="quill" viewBox="0 0 340 145" aria-hidden="true" fill="none">
    <defs>
      <pattern id="quill-dots" width="4" height="4" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r=".85" fill="currentColor"/>
      </pattern>
    </defs>
    <circle cx="268" cy="67" r="51" fill="url(#quill-dots)" opacity=".42"/>
    <circle cx="267" cy="64" r="37" fill="var(--poster-moon)" opacity=".82"/>
    <path d="M9 124c23-2 47-16 42-21-6-6-32 28-10 25 11-1 22-14 25-13 4 2-8 11 0 10 5 0 14-10 16-9s-5 9 0 8c12-2 53-33 44-37-8-4-40 43-20 39 12-2 18-14 22-12 2 2-8 12 1 10 6-1 15-7 17-6s-1 5 4 5c12 0 26-5 45-2"
      stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M195 121l4-14 11-6 5 6-7 10z" fill="currentColor"/>
    <path d="M196 120l9-9" stroke="var(--poster-paper)"/>
    <path d="M205 103Q203 79 225 63l-1 10 8-15Q258 36 316 10L211 106Z" fill="var(--poster-accent)"/>
    <path d="M211 106 316 10Q306 42 283 63l-19 5 12 1-20 16-17 2 10 3Q228 105 211 106" fill="var(--poster-corner)"/>
    <path d="M212 106Q246 94 266 73L294 37Z" fill="url(#quill-dots)"/>
    <path d="M204 111Q250 56 316 10" stroke="var(--poster-paper)" stroke-width="3"/>
    <path d="M206 111Q250 56 316 10" stroke="currentColor" stroke-width="1.2"/>
    <path d="M200 107l9 9m-6-12 9 9" stroke="var(--poster-planet)" stroke-width="3"/>
    <circle cx="183" cy="132" r="2.5" fill="currentColor"/>
    <path d="M175 59q1 12 11 13-10 1-11 13-1-12-11-13 10-1 11-13" fill="var(--poster-planet)"/>
  </svg>
</template>

<style scoped>
.quill {
  display:block;pointer-events:none;color:var(--poster-type);
  width:clamp(200px,21vw,310px);max-width:100%;max-height:16vh;
  margin:clamp(16px,4vh,48px) 0 0 auto
}
@media(max-width:850px) {.quill {width:175px;margin-top:14px}}
@media(max-height:620px) {.quill {display:none}}
</style>
