<script>
let previousVisit
</script>

<script setup>
import { onMounted, onBeforeUnmount, ref, provide, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { setPageTitle } from '../utils/pageTitle'
import Poster from '../components/Poster.vue'
import LabPage from '../components/LabPage.vue'
import ShelfView from './ShelfView.vue'
import GalleryView from './GalleryView.vue'
import SectionView from './SectionView.vue'
import { contents as sections } from '../../data/structure'

const views = { shelf: ShelfView, gallery: GalleryView }
const flow = ref(null)
const active = ref(0)
// 附页跟在最后一个公开分区之后，不加入导航圆点。
const labIndex = sections.length + 1
const route = useRoute()
const titles = ref({})
watchEffect(() => {
  const section = sections[active.value - 1]
  const title = titles.value[section?.path] || section?.title || '封面'
  setPageTitle(active.value === labIndex ? '实验室' : title)
})
const start = sections.findIndex(s => s.path.slice(1) === route.query.section) + 1
// 浏览器后退时恢复分区和页码；点“封面”新建的历史记录仍从头开始。
const position = history.state?.position
const pathAtMount = route.fullPath
const visit = previousVisit?.path === pathAtMount && previousVisit.position === position ? previousVisit : null
const pages = visit?.pages || new Map()
if (!visit && start) {
  const path = sections[start-1].path
  pages.set(path === '/shelf' && route.query.archive === '1' ? '/archive' : path, Number(route.query.p) || 1)
}
provide('homeFlow', pages)
onBeforeUnmount(() => {
  window.removeEventListener('wheel', wheel)
  previousVisit = { position, path:pathAtMount, active:active.value, pages,
    offsets:Array.from(flow.value.querySelectorAll('.print-scroll'), el => el.scrollTop) }
})

function update() {
  const el = flow.value
  active.value = Math.min(labIndex, Math.max(0,Math.round(el.scrollTop / el.clientHeight)))
}
let lockedUntil = 0, lastWheel = 0
function lock(ms) {
  lockedUntil = Math.max(lockedUntil, performance.now() + ms)
}
function go(i) {
  const target = flow.value.children[i]
  if (!target) return
  lock(650)
  target.focus({preventScroll:true})
  flow.value.scrollTo({top:target.offsetTop})
}
// 原生吸附在慢滑不足半屏时会退回原处。只补足从分区边界开始的单指纵向滑动。
let swipe
function startSwipe(event) {
  swipe = null
  const el = flow.value
  if (event.touches.length !== 1 || window.visualViewport?.scale > 1 ||
      event.target.closest('dialog,input,select,textarea,pre,table') ||
      Math.abs(el.scrollTop - el.children[active.value].offsetTop) > 1) return
  const inner = event.target.closest('.print-scroll')
  swipe = {
    point:event.touches[0], index:active.value,
    canGoUp:!inner || inner.scrollTop <= 1,
    canGoDown:!inner || inner.scrollTop + inner.clientHeight >= inner.scrollHeight - 1
  }
}
function endSwipe(event) {
  const start = swipe
  swipe = null
  if (!start || event.touches.length || window.visualViewport?.scale > 1) return
  const dy = start.point.clientY - event.changedTouches[0].clientY
  const dx = start.point.clientX - event.changedTouches[0].clientX
  if (Math.abs(dy) < 60 || Math.abs(dy) < Math.abs(dx) * 1.5 ||
      !(dy > 0 ? start.canGoDown : start.canGoUp)) return
  const container = flow.value
  requestAnimationFrame(() => {
    if (container === flow.value) go(start.index + Math.sign(dy))
  })
}
function wheel(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || !e.deltaY ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector('dialog[open]')) return
  const dir = Math.sign(e.deltaY)
  const busy = performance.now() < lockedUntil
  const gap = e.timeStamp - lastWheel
  lastWheel = e.timeStamp
  const inner = flow.value.children[active.value].querySelector('.print-scroll')
  if (!busy && inner && (dir < 0 ? inner.scrollTop > 1 :
    inner.scrollHeight - inner.clientHeight - inner.scrollTop > 1)) {
    // 长内容优先在当前屏内滚动，避免跳过手机相册中的照片。
    if (!inner.contains(e.target)) {
      e.preventDefault()
      inner.scrollTop += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? inner.clientHeight : 1)
    }
    return
  }
  e.preventDefault()
  if (busy) {
    // 吸收触控板的惯性尾段，不让一次长滑动连翻多屏。
    if (gap < 95 && Math.abs(e.deltaY) < 16) lock(160)
    return
  }
  go(active.value + dir)
}
onMounted(() => {
  window.addEventListener('wheel', wheel, { passive:false })
  flow.value.scrollTo({top:flow.value.children[visit?.active ?? start].offsetTop,behavior:'instant'})
  if (visit) flow.value.querySelectorAll('.print-scroll').forEach((el,i) => { el.scrollTop = visit.offsets[i] || 0 })
  update()
})
</script>

<template>
  <div ref="flow" class="flow" tabindex="0" aria-label="首页分区" @scroll.passive="update"
    @touchstart.passive="startSwipe" @touchend.passive="endSwipe" @touchcancel="swipe=null">
    <div class="scene front" tabindex="-1">
      <Poster @explore="go(1)"/>
    </div>
    <div v-for="(section,i) in sections" :key="section.path" tabindex="-1"
      class="scene chapter" :data-active="active===i+1 || undefined">
      <component :is="views[section.type] || SectionView"
        @section-title="titles[section.path]=$event"
        :section="section"/>
      <div class="tail">
        <span>§ {{String(i+1).padStart(2,'0')}}　{{section.title}}</span>
        <button @click="go(i+1===sections.length ? 0 : i+2)">
          {{sections[i+1] ? sections[i+1].title+'　↓' : '回到封面　↑'}}
        </button>
      </div>
    </div>
    <div class="scene" tabindex="-1">
      <LabPage :active="active===labIndex" @back="go(labIndex-1)"/>
    </div>
  </div>
  <nav v-if="active && active!==labIndex" class="rail" aria-label="分区导航">
    <button v-for="(title,i) in ['封面',...sections.map(s=>s.title)]" :key="i"
      :aria-current="active===i?'location':undefined" @click="go(i)">
      <span>{{title}}</span><i/>
    </button>
  </nav>
</template>

<style scoped>
.flow {position:absolute;inset:0;overflow:auto;scroll-snap-type:y mandatory;scrollbar-width:none;color:var(--poster-type)}
.scene {position:relative;height:100%;box-sizing:border-box;scroll-snap-align:start;scroll-snap-stop:always;outline:none}
.chapter {display:flex;flex-direction:column;padding:max(98px,14vh) 0 0}
.chapter:nth-child(odd){background:rgb(16 25 42 / 4%)}
.tail {width:min(79vw,1140px);margin:0 auto 2vh;display:flex;align-items:center;justify-content:space-between;border-top:1px solid color-mix(in srgb,var(--poster-type) 25%,transparent);padding-top:6px;letter-spacing:.12em;color:var(--poster-accent);font-size:14px}
.tail span {font:italic 14px Georgia,serif}
.chapter:has(.shelf)::before {
  content:'';position:absolute;inset:0;pointer-events:none;
  --radius:clamp(35vh,34vw,52vh);
  --rim:color-mix(in srgb,var(--poster-accent) 25%,transparent);
  --tint:color-mix(in srgb,var(--poster-corner) 28%,transparent);
  background:radial-gradient(circle at 106% 119%,
    var(--tint) calc(var(--radius) - 1px),var(--rim) var(--radius),
    transparent calc(var(--radius) + 1px) calc(var(--radius) + 13px),
    var(--rim) calc(var(--radius) + 14px),transparent calc(var(--radius) + 15px));
}
.chapter:has(.shelf)::after {
  content:'';position:absolute;pointer-events:none;right:0;bottom:0;width:min(44vw,65vh);height:38%;
  background:radial-gradient(circle,var(--poster-accent) .8px,transparent 1px) 0 0/6px 6px;
  opacity:.32;mask-image:radial-gradient(ellipse at 100% 100%,black,transparent 68%)
}
.tail button {padding:10px 0}
.tail button:hover {color:var(--poster-type)}
.rail {position:absolute;right:2vw;top:50%;transform:translateY(-50%);z-index:2}
.rail button {display:flex;align-items:center;justify-content:flex-end;color:var(--poster-type);gap:8px;padding:11px;width:100%}
.rail i {width:8px;height:8px;border:1px solid var(--poster-accent);border-radius:50%}
.rail [aria-current] i {border-color:var(--poster-highlight);background:var(--poster-highlight);transform:scale(1.35)}
.rail span {position:absolute;right:26px;white-space:nowrap;pointer-events:none;background:var(--poster-paper);opacity:0;font-size:13px}
.rail button:is(:hover,:focus-visible) span {opacity:1}
.rail button:is(:hover,:focus-visible) i {background:var(--poster-type)}
@media(max-width:850px){
  .chapter{padding-top:100px}
  .rail {right:0}
  .tail {width:83vw}
}
@media(pointer:coarse),(max-width:579px) {
  .flow {overscroll-behavior-y:contain}
  .tail {margin-bottom:max(5px,env(safe-area-inset-bottom));padding-top:0;font-size:13px}
  .chapter {padding-bottom:0}
  .rail button {height:44px;padding-inline:9px;width:clamp(26px,8vw,36px);touch-action:manipulation}
  .rail button:not(:focus-visible) span {opacity:0}
  .rail button:active span {opacity:1}
  .tail button {min-height:44px}
}
@media(max-width:650px),(max-height:680px){.chapter{padding-top:82px}}
@media(max-height:520px) and (min-width:580px) {
  .chapter {padding-top:76px}
  .tail {margin-bottom:0}
  .tail button {min-height:38px}
}
@media(min-width:580px) and (max-width:850px){
  .chapter :deep(.print-layout){display:grid;grid-template-columns:27% minmax(0,1fr);gap:7%}
  .chapter :deep(.mast){margin-left:0}
}
@media(prefers-reduced-motion:no-preference) {
  .flow {scroll-behavior:smooth}
  .rail i,.rail span {transition:.25s}
  @supports (animation-timeline:view()) {
    .front {view-timeline:--leave}
    .front :deep(.sky){animation:recede linear both;animation-timeline:--leave;animation-range:exit 0% exit 78%}
    .chapter {view-timeline:--chapter}
    .chapter :deep(.mast),.chapter :deep(.print-main){
      animation:arrive linear both;animation-timeline:--chapter;animation-range:entry 0% exit 100%
    }
    .chapter :deep(.print-main){animation-name:slide}
    @keyframes recede {to{translate:-15vw 18vh;scale:.6;opacity:0}}
    @keyframes arrive {
      from{translate:8vw 4vh;scale:.78;opacity:0}
      42%,58%{translate:0;scale:1;opacity:1}
      to{translate:-4vw 0;scale:.9;opacity:0}
    }
    @keyframes slide {
      from{translate:5vw 2vh;opacity:0}
      46%,54%{translate:0;opacity:1}
      to{translate:3vw -2vh;opacity:0}
    }
  }
}
</style>
