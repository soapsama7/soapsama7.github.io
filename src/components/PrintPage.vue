<script setup>
import { theme } from '../composables/themes'
import { inject, onMounted, onUnmounted, ref, watch } from 'vue'

const props = defineProps({sectionPath:String, title:String, subtitle:String, resetKey:String, total:{type:Number, default:1}})
const sheet = ref(null)
const home = inject('homeFlow')
const pageKey = props.sectionPath
const page = ref(Math.max(1, Math.min(props.total, Math.trunc(home.get(pageKey)) || 1)))
watch(()=>props.resetKey,()=>{
  page.value = 1
  home.set(pageKey,1)
})
function flip(step) {
  const p = page.value + step
  if (p < 1 || p > props.total) return
  page.value = p
  home.set(pageKey,p)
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
  if(!sheet.value.closest('[data-active]')) return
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
  <section class="print-page" :aria-label="title">
    <div class="print-scroll" ref="sheet">
      <div class="print-layout">
        <slot name="ornament"/>
        <aside>
          <div class="mast">
            <svg class="spray" viewBox="0 0 320 130" aria-hidden="true">
              <g v-if="theme.id==='sky'">
                <use href="#wind-cloud" transform="translate(22 93) scale(.74)"/>
                <use href="#wind-bird" transform="translate(205 40) scale(.6)"/>
              </g>
              <use v-else :href="theme.id==='matcha'?'#wind-sprig':'#wind-scatter'" transform="translate(14 104) scale(.9)"/>
            </svg>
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
  </section>
</template>
<style src="../styles/print.css"></style>
