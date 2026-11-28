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
    lead="书籍最后一页记着版本、印数和作者。这里放关于我和站点信息。"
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
          <td>（待填写）</td>
        </tr>
        <tr>
          <th>版本</th>
          <td>myBlog 私家版 第一号</td>
        </tr>
      </tbody>
    </table>

    <div class="stub">这里还没写完。</div>
  </PageShell>
</template>
