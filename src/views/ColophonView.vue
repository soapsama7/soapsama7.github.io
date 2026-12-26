<script setup>
import PrintPage from '../components/PrintPage.vue'
import { siteTitle } from '../nav'
</script>
<template>
  <PrintPage title="后记" subtitle="あとがき">
    <div class="print-caption">{{ siteTitle }} <small>私家版</small></div>
    <div class="afterword">
      <p>我是 soap。</p>
      <p>这里收着写代码时的笔记、比赛后的复盘，还有一些想留住的日子。</p>
      <p>Java 后端 / AI 应用 / 日系事物</p>
      <a href="https://github.com/soapsama7">GitHub · @soapsama7 ↗</a>
      <p>设计灵感来自 <a href="https://cowardly-witch.netlify.app/">臆病な魔女 ↗</a></p>
    </div>
  </PrintPage>
</template>
<style scoped>
.afterword {font-size:clamp(16px,1.4vw,21px);line-height:2;letter-spacing:.05em}
.afterword a {border-bottom:1px solid var(--mint)}
</style>
