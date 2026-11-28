<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PageShell from '../components/PageShell.vue'
import { volumes, getVolume } from '../../data/volumes.js'
import { postsOf, formatDate } from '../utils/posts'
import { nextOf, prevOf } from '../order'
import { pageOf } from '../../data/structure.js'

const route = useRoute()
const book = computed(() => getVolume(route.params.volume))
const list = computed(() => postsOf(route.params.volume))
const prev = computed(() => prevOf(route))
const next = computed(() => nextOf(route))

// 02—1 表示「书架这一章的第 1 本」
const no = computed(() => {
  const index = volumes.findIndex((item) => item.dir === route.params.volume)
  return index >= 0 ? `${pageOf('/shelf')}—${index + 1}` : ''
})
</script>

<template>
  <PageShell
    :chapter="book ? book.title : '册'"
    :no="no"
    :title="book ? book.title : '找不到这一册'"
    :lead="book ? book.desc : ''"
    :prev="prev"
    :next="next"
  >
    <template #crumb>
      <span class="crumb">
        <RouterLink class="crumb__link" to="/shelf">书架</RouterLink>
        <span class="crumb__sep">/</span>
        <span>{{ book ? book.title : '册' }}</span>
      </span>
    </template>

    <ul v-if="list.length" class="list">
      <li v-for="(post, index) in list" :key="post.slug">
        <RouterLink
          class="list__row"
          :to="{ name: 'article', params: { volume: post.volume, slug: post.slug } }"
        >
          <span class="list__no">{{ String(list.length - index).padStart(2, '0') }}</span>
          <span class="list__main">
            <span class="list__title">{{ post.title }}</span>
            <span v-if="post.summary" class="list__summary">{{ post.summary }}</span>
          </span>
          <span class="list__date">{{ formatDate(post.date) }}</span>
        </RouterLink>
      </li>
    </ul>

    <div v-else class="stub">这一册还没有文章。</div>
  </PageShell>
</template>
