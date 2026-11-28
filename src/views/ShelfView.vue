<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PageShell from '../components/PageShell.vue'
import { volumes } from '../../data/volumes.js'
import { countOf, yearsOf } from '../utils/posts'
import { nextOf, prevOf } from '../order'

const route = useRoute()
const prev = computed(() => prevOf(route))
const next = computed(() => nextOf(route))

const shelf = volumes.map((book) => ({
  ...book,
  count: countOf(book.dir),
  years: yearsOf(book.dir)
}))

// 书脊厚度按篇数走：写得越多，那本书越厚
function spineHeight (count) {
  return `${Math.max(88, Math.min(220, 70 + count * 10))}px`
}
</script>

<template>
  <PageShell
    chapter="书架"
    title="书架"
    lead="几册书立在架上。点书脊抽出来，翻它的目录。"
    :prev="prev"
    :next="next"
  >
    <div class="shelf">
      <RouterLink
        v-for="book in shelf"
        :key="book.dir"
        class="book"
        :class="[`book--${book.spine}`, { 'book--blank': !book.count }]"
        :to="{ name: 'volume', params: { volume: book.dir } }"
      >
        <span class="book__spine" :style="{ height: spineHeight(book.count) }">
          <span class="book__spine-title">{{ book.title }}</span>
          <span class="book__spine-count">{{ book.count ? `${book.count} 篇` : '空白' }}</span>
        </span>

        <span class="book__meta">
          <span class="book__name">{{ book.title }}</span>
          <span class="book__desc">{{ book.desc }}</span>
          <span v-if="book.years" class="book__years">{{ book.years }}</span>
        </span>
      </RouterLink>
    </div>
  </PageShell>
</template>
