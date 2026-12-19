<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
const props = defineProps({ total: {type:Number,default:1}, label:String })
const route = useRoute()
const router = useRouter()
const current = computed(() => Math.min(props.total, Math.max(1,parseInt(route.query.p) || 1)))
function flip(delta) {
  const p = current.value + delta
  if (p >= 1 && p <= props.total) router.push({query:{...route.query,p}})
}
function keys(e) {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.shiftKey || e.metaKey || e.target.closest('input,textarea,dialog') || document.querySelector('dialog[open]')) return
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
  e.preventDefault()
  flip(e.key === 'ArrowLeft' ? -1 : 1)
}
onMounted(()=>document.addEventListener('keydown',keys))
onUnmounted(()=>document.removeEventListener('keydown',keys))
</script>

<template>
  <section class="page folio" :aria-label="label">
    <div class="page__shade"/>
    <div class="leaves">
      <div class="leaf verso"><slot name="left" :page="current"/></div>
      <div class="leaf recto" :key="current"><slot name="right" :page="current"/></div>
    </div>
    <footer>
      <RouterLink to="/" class="ink-link">↶ 封面</RouterLink>
      <RouterLink v-if="route.path!=='/contents'" to="/contents" class="ink-link">目次</RouterLink>
      <slot name="actions"/>
      <nav v-if="total>1" aria-label="翻页">
        <button :disabled="current===1" @click="flip(-1)" aria-label="上一页">‹</button>
        <span aria-live="polite">{{current}} / {{total}}</span>
        <button :disabled="current===total" @click="flip(1)" aria-label="下一页">›</button>
      </nav>
    </footer>
  </section>
</template>
