<template>
  <main class="missing">
    <div>
      <h1>
        <svg viewBox="0 0 600 260" aria-hidden="true">
          <defs>
            <path id="petal" d="M0 0Q3-25 24-25L21-19L29-21Q27-2 0 0"/>
          </defs>
          <ellipse cx="301" cy="134" rx="282" ry="61" transform="rotate(-14 301 134)"
            fill="none" stroke="currentColor" opacity=".32" stroke-dasharray="3 4"/>
          <circle cx="300" cy="130" r="99" fill="var(--poster-moon)" opacity=".48"/>
          <use href="#petal" transform="translate(45 95) rotate(-14)"/>
          <use href="#petal" transform="translate(86 79) rotate(52) scale(.48)"/>
          <use href="#petal" transform="translate(464 32) rotate(22) scale(.7)"/>
          <use href="#petal" transform="translate(525 178) rotate(93) scale(1.18)"/>
          <use href="#petal" transform="translate(474 225) rotate(58) scale(.58)"/>
        </svg>
        <span>404</span>
      </h1>
      <p>这一页，似乎被风吹走了。</p>
      <nav>
        <RouterLink to="/">← 返回封面</RouterLink>
        <RouterLink to="/shelf">前往文集 →</RouterLink>
      </nav>
    </div>
  </main>
</template>

<style scoped>
.missing {
  display:grid;place-items:center;height:100%;overflow:auto;text-align:center;
  color:var(--poster-type);padding:64px 0 32px
}
h1 {
  width:min(88vw,72vh,660px);aspect-ratio:600/260;
  margin:0 auto;position:relative;display:grid;place-items:center;
  font:italic 500 min(29vw,24vh,218px)/1 Georgia,serif
}
svg {position:absolute;inset:0;width:100%;fill:var(--poster-planet)}
span {transform:rotate(-8deg);letter-spacing:-.055em;color:var(--poster-type)}
p {margin:1.2em 0 2em;font-size:clamp(17px,1.55vw,26px);letter-spacing:.14em}
nav {display:flex;justify-content:center;gap:clamp(24px,5vw,76px)}
a {padding:9px 0;border-bottom:1px solid;letter-spacing:.08em;color:var(--poster-accent)}
a:hover,a:focus-visible {color:var(--poster-highlight)}
@media(pointer:coarse) {
  a {display:grid;align-items:center;min-height:44px}
  .missing {padding-top:86px}
}
@media(max-height:500px) {
  .missing {padding:80px 0 8px}
  h1 {width:min(52dvh,78vw);font-size:min(17dvh,25vw)}
  p {margin:.6em 0}
}
</style>
