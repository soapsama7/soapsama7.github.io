<script setup>
import PageShell from '../components/PageShell.vue'
import { contents } from '../../data/structure.js'

const next = contents[0] ? contents[0].path : ''
</script>

<template>
  <PageShell
    chapter="目录"
    title="目录"
    lead="技术笔记、生活随笔，以及一些旧时的故事。"
    prev="/"
    :next="next"
  >
    <ul class="toc">
      <li v-for="(item,index) in contents" :key="item.path">
        <RouterLink class="toc__row" :to="item.path">
          <span class="toc__no">{{ String(index+1).padStart(2,"0") }}</span>
          <span class="toc__name">{{ item.title }}</span>
          <span class="toc__desc">{{ item.desc }}</span>
        </RouterLink>
      </li>
    </ul>
  </PageShell>
</template>
