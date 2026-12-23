<script setup>
import { computed, inject, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { contents } from '../../data/structure'

const props = defineProps({sectionPath:String, title:String, subtitle:String, resetKey:String, total:{type:Number, default:1}})
const route = useRoute()
const router = useRouter()
const sheet = ref(null)
const links = contents.filter(item => item.tab)
const activePath = route.name === 'volume' ? '/shelf' : route.path
const home = inject('homeFlow', null)
const pageKey = props.sectionPath
const localPage = ref(Math.max(1, Math.min(props.total,Math.trunc(home?.get(pageKey)) || 1)))
watch(()=>props.resetKey,()=>{
  if(home) {
    localPage.value = 1
    home.set(pageKey,1)
  } else if (route.query.p) router.replace({query:{...route.query,p:undefined}})
})
const page = computed(()=>home ? localPage.value : Math.max(1, Math.min(props.total,parseInt(route.query.p) || 1)))
function flip(step) {
  const p = page.value + step
  if(p < 1 || p > props.total) return
  if(home) {
    localPage.value = p
    home.set(pageKey, p)
  }
  else router.push({query:{...route.query,p}})
}
defineExpose({ goToPage: target => flip(target - page.value) })
let touch
function startSwipe(event) {
  const point = event.touches[0]
  // 留出屏幕边缘给系统的返回手势，表单和缩放操作不参与翻页。
  touch = props.total > 1 && event.touches.length === 1 &&
    point.clientX > 24 && point.clientX < window.innerWidth - 24 &&
    !event.target.closest('select,input,textarea,[contenteditable]') ? point : null
}
function finishSwipe(event) {
  const start = touch
  touch = null
  if (!start || event.touches.length || window.visualViewport?.scale > 1) return
  const end = event.changedTouches[0]
  const dx = end.clientX - start.clientX
  if (Math.abs(dx) < 54 || Math.abs(dx) < Math.abs(end.clientY - start.clientY)*1.7) return
  flip(dx < 0 ? 1 : -1)
}
function keys(e) {
  if(home && !sheet.value.closest('[data-active]')) return
  if(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input,textarea,select,dialog,[contenteditable]') || document.querySelector('dialog[open]')) return
  if(e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    flip(e.key === 'ArrowRight' ? 1 : -1)
  }
}
watch(page,()=>{
  sheet.value.scrollTop = 0
},{flush:'post'})
onMounted(()=>document.addEventListener('keydown',keys))
onUnmounted(()=>document.removeEventListener('keydown',keys))
</script>
<template>
  <component :is="home ? 'section' : 'main'" class="print-page" :aria-label="title">
    <header v-if="!home">
      <RouterLink to="/">封面</RouterLink>
      <RouterLink v-for="item in links" :key="item.path" :to="item.path" :class="{chosen:item.path===activePath}">{{item.title}}</RouterLink>
      <RouterLink to="/contents" :class="{chosen:route.path==='/contents'}">目次 ☰</RouterLink>
    </header>
    <div class="print-scroll" ref="sheet">
      <div class="print-layout">
        <slot name="ornament"/>
        <aside>
          <div class="mast">
            <div class="seal" aria-hidden="true"><i/>✦</div>
            <h1>{{ title }}</h1>
            <small>{{ subtitle }}</small>
          </div>
          <slot name="tools"/>
        </aside>
        <section class="print-main" :class="{paginated:total>1}"
          @touchstart.passive="startSwipe" @touchend.passive="finishSwipe" @touchcancel="touch=null">
          <div :key="page" class="print-content"><slot :page="page"/></div>
          <nav v-if="total>1" class="pager" aria-label="翻页">
            <button :disabled="page===1" @click="flip(-1)" aria-label="上一页">←</button>
            <span aria-live="polite" aria-atomic="true">{{String(page).padStart(2,'0')}}　/　{{String(total).padStart(2,'0')}}</span>
            <button :disabled="page===total" @click="flip(1)" aria-label="下一页">→</button>
          </nav>
        </section>
      </div>
    </div>
  </component>
</template>
<style src="../print.css"></style>
