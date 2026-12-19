<script setup>
import PageShell from '../components/PageShell.vue'
import { neighbourOf } from '../../data/structure.js'

// 这一页在目录的最后一项：左边是书架，右边到头
const { prev, next } = neighbourOf('/colophon')
</script>

<template>
  <PageShell
    chapter="关于"
    title="关于"
    lead="我是 soap。这里收着写代码时的笔记、比赛后的复盘，还有一些想留住的日子。"
    :prev="prev"
    :next="next"
  >
    <table class="info">
      <tbody>
        <tr>
          <th>作者</th>
          <td>soap</td>
        </tr>
        <tr>
          <th>兴趣</th>
          <td>Java 后端 / AI 应用 / 日系事物</td>
        </tr>
        <tr>
          <th>联系</th>
          <td><a href="https://github.com/soapsama7">GitHub · @soapsama7 ↗</a></td>
        </tr>
        <tr>
          <th>版本</th>
          <td>夜の手帖 · 私家版</td>
        </tr>
      </tbody>
    </table>

    <p>设计灵感来自 <a href="https://cowardly-witch.netlify.app/">臆病な魔女 ↗</a></p>
  </PageShell>
</template>
