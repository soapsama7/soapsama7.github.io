<script setup>
import { onMounted, onUnmounted } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import { direction } from './nav'

const router = useRouter()

// 「上一页 / 下一页是谁」只由 order.js 回答，键盘和页脚按钮问的是同一个函数。
// 这里用动态引入：order.js 依赖全部文章，静态引入会让封面页背下十几万字正文。
// 真要按方向键了才去取，模块第一次下载后就被缓存，之后没有额外开销。
async function onKeydown (e) {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return

  const { nextOf, prevOf } = await import('./order')
  const route = router.currentRoute.value
  const target = e.key === 'ArrowRight' ? nextOf(route) : prevOf(route)
  if (target) router.push(target)
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="stage">
    <!-- 注意：不要加 mode="out-in"，翻页时新旧两页必须同时在场上，
         旧页盖在新页上面被裁掉，新页在下面露出来 -->
    <RouterView v-slot="{ Component, route }">
      <Transition :name="'turn-' + direction">
        <component :is="Component" :key="route.path" />
      </Transition>
    </RouterView>
  </div>
</template>
