<script setup>
import { ref, onUnmounted } from 'vue'

const template = `{
  title: "你的网站名称",
  url: "https://example.com/",
  desc: "一句话介绍你的小站",
  avatar: "https://example.com/avatar.jpg"
}`
const code = ref(null)
const status = ref('')
let timer
async function copy() {
  try {
    await navigator.clipboard.writeText(template)
    status.value = '已复制'
  } catch {
    if (!code.value) return
    window.getSelection()?.selectAllChildren(code.value)
    status.value = '请手动复制'
  }
  clearTimeout(timer)
  timer = setTimeout(() => { status.value = '' }, 2500)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <section class="letter" aria-label="交换友链">
    <h2>来交换友链吧！</h2>
    <p>欢迎把你的小站介绍给我。填好下面这段信息，通过主页上的链接联系我就好。</p>
    <div>
      <span>来信格式</span>
      <button aria-live="polite" @click="copy">{{status || '复制格式'}}</button>
    </div>
    <pre ref="code">{{template}}</pre>
    <p class="sign">期待你的来信。 ✦</p>
  </section>
</template>

<style scoped>
.letter {border-block:1px solid var(--rule);padding:clamp(14px,2.6vh,26px) 0;line-height:1.8}
h2 {font-size:clamp(21px,2vw,28px);font-weight:500;letter-spacing:.08em;margin:0}
p {margin:.6em 0}
div {display:flex;justify-content:space-between;align-items:center;font-size:14px;color:var(--mint);letter-spacing:.12em}
button {color:var(--rose);padding:10px 0;min-height:44px;text-decoration:underline;text-underline-offset:5px}
pre {margin:0;padding:12px clamp(10px,1.6vw,22px);background:color-mix(in srgb,var(--poster-type) 5%,transparent);
  border-left:2px solid var(--mint);white-space:pre-wrap;overflow-wrap:anywhere;user-select:all;font:clamp(12px,1vw,15px)/1.9 var(--mono)}
.sign {text-align:right;margin:1em 0 0;color:var(--mint);letter-spacing:.1em}
@media(prefers-reduced-motion:no-preference){
  .letter>* {animation:unfold .38s ease-out backwards}
  .letter :is(div,pre) {animation-delay:.08s}
  .sign {animation-delay:.16s}
  @keyframes unfold {from {opacity:0;translate:0 10px}}
}
</style>
