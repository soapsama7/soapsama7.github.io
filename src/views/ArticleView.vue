<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PageShell from '../components/PageShell.vue'
import { getVolume } from '../../data/volumes.js'
import { getPost, formatDate } from '../utils/posts'
import { nextOf, prevOf } from '../order'

const route = useRoute()

// 地址里带着册名，所以不会和别的册的同名文章搞混
const post = computed(() => getPost(route.params.volume, route.params.slug))
const book = computed(() => getVolume(route.params.volume))
const prev = computed(() => prevOf(route))
const next = computed(() => nextOf(route))
</script>

<template>
  <PageShell
    :chapter="book ? book.title : '文章'"
    :no="post ? formatDate(post.date) : ''"
    :title="post ? post.title : '找不到这一页'"
    :prev="prev"
    :next="next"
  >
    <template #crumb>
      <span class="crumb">
        <RouterLink class="crumb__link" to="/shelf">书架</RouterLink>
        <span class="crumb__sep">/</span>
        <RouterLink
          v-if="book"
          class="crumb__link"
          :to="{ name: 'volume', params: { volume: book.dir } }"
        >
          {{ book.title }}
        </RouterLink>
        <span class="crumb__sep">/</span>
        <span class="crumb__here">{{ post ? post.title : '—' }}</span>
      </span>
    </template>

    <article v-if="post" class="prose" v-html="post.html"></article>

    <nav v-if="post" class="prose-back">
      <RouterLink :to="{ name: 'volume', params: { volume: post.volume } }">
        ← 回《{{ book ? book.title : post.volume }}》目录
      </RouterLink>
    </nav>

    <div v-else class="stub">这篇文章还不存在。回书架选别的吧。</div>
  </PageShell>
</template>
