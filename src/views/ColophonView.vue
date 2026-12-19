<script setup>
import Folio from '../components/Folio.vue'
import { asset } from '../../data/cover'
</script>

<template>
  <Folio label="关于">
    <template #left>
      <h1 class="folio-title">后记 <small>夜の手帖 · 私家版</small></h1>
      <div class="snapshot hero-photo">
        <img :src="asset('cover/room.webp')" alt="窗外的雨夜">
      </div>
    </template>
    <template #right>
      <div class="letter-note">
        <p>我是 soap。</p>
        <p>这里收着写代码时的笔记、比赛后的复盘，还有一些想留住的日子。</p>
        <p>Java 后端 / AI 应用 / 日系事物</p>
        <a class="ink-link" href="https://github.com/soapsama7">GitHub · @soapsama7 ↗</a>
        <p>设计灵感来自 <a class="ink-link" href="https://cowardly-witch.netlify.app/">臆病な魔女 ↗</a></p>
      </div>
    </template>
  </Folio>
</template>
