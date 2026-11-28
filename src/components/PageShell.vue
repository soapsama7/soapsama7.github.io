<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { pageOf } from '../../data/structure.js'
import Hangings from './Hangings.vue'

// 这个组件故意不引入 order.js——它依赖全部文章数据，一引就会把十几万字正文拖进封面首屏。
// prev / next 由各页从 order.js 算好传进来；空字符串表示这一头到头了。
const props = defineProps({
  chapter: { type: String, default: '' },
  no: { type: String, default: '' },
  title: { type: String, default: '' },
  lead: { type: String, default: '' },
  prev: { type: String, default: '' },
  next: { type: String, default: '' }
})

const router = useRouter()
const route = useRoute()

// 不传 no 就按目录顺序自动算页码：目录 01、第一条 02、第二条 03
const shownNo = computed(() => props.no || pageOf(route.path))

const go = (target) => {
  if (target) router.push(target)
}
</script>

<template>
  <section class="page">
    <Hangings tone="dark" />
    <div class="page__shade" />

    <header class="page__head">
      <slot name="crumb"><span>{{ chapter }}</span></slot>
      <span>{{ shownNo }}</span>
    </header>

    <div class="page__scroll">
      <div class="page__body">
        <p class="page__eyebrow">{{ shownNo }} ・ {{ chapter }}</p>
        <h2 class="page__title"><span>{{ title }}</span></h2>
        <p v-if="lead" class="page__lead">{{ lead }}</p>
        <slot />
      </div>
    </div>

    <footer class="page__foot">
      <button v-if="prev" class="foot-btn" @click="go(prev)">← 上一页</button>
      <span v-else class="foot-btn foot-btn--ghost">―</span>
      <span class="foot-btn foot-btn--ghost">{{ shownNo }}</span>
      <button v-if="next" class="foot-btn" @click="go(next)">下一页 →</button>
      <span v-else class="foot-btn foot-btn--ghost">― 完 ―</span>
    </footer>

    <button v-if="next" class="page__edge" aria-label="下一页" @click="go(next)" />
  </section>
</template>
