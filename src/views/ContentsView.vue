<script setup>
import PageShell from '../components/PageShell.vue'
import { contents } from '../../data/structure.js'

const next = contents[0] ? contents[0].path : ''
</script>

<template>
  <PageShell
    chapter="目录"
    title="目录"
    lead="点按条目进入；也可以不点，从右缘继续往后翻。"
    prev="/"
    :next="next"
  >
    <ul class="toc">
      <li v-for="item in contents" :key="item.path">
        <RouterLink class="toc__row" :to="item.path">
          <span class="toc__no">{{ item.no }}</span>
          <span class="toc__name">{{ item.title }}</span>
          <span class="toc__desc">{{ item.desc }}</span>
        </RouterLink>
      </li>
    </ul>
  </PageShell>
</template>
