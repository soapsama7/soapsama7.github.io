<script>
let previousVisit
</script>

<script setup>
import { onMounted, onBeforeUnmount, ref, provide } from 'vue'
import Poster from './Poster.vue'
import ShelfView from '../views/ShelfView.vue'
import GalleryView from '../views/GalleryView.vue'
import SectionView from '../views/SectionView.vue'
import { contents } from '../../data/structure'

const sections = contents.filter(item => item.tab)
const views = { gallery: GalleryView, links: SectionView }
const flow = ref(null)
const active = ref(0)
// 浏览器后退时恢复分区和页码；点“封面”新建的历史记录仍从头开始。
const position = history.state?.position
const visit = previousVisit?.position === position ? previousVisit : null
const pages = visit?.pages || new Map()
provide('homeFlow', pages)
onBeforeUnmount(() => {
  previousVisit = { position, top:flow.value.scrollTop, pages }
})

function update() {
  const el = flow.value
  const middle = el.scrollTop + el.clientHeight / 2
  active.value = Array.from(el.children).findLastIndex(child => child.offsetTop <= middle)
}
function go(i) {
  const target = flow.value.children[i]
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
}
onMounted(() => {
  if (visit) flow.value.scrollTo({top:visit.top,behavior:'instant'})
  update()
})
</script>

<template>
  <div ref="flow" class="flow" tabindex="0" aria-label="首页分区" @scroll.passive="update">
    <div class="scene front" tabindex="-1">
      <Poster @explore="go(1)"/>
    </div>
    <div v-for="(section,i) in sections" :key="section.path" tabindex="-1"
      class="scene chapter" :data-active="active===i+1 || undefined">
      <component :is="section.path==='/shelf' ? ShelfView : views[section.type] || SectionView"
        :section="section"/>
      <div class="tail">
        <RouterLink :to="section.path">{{section.title}}独立页 ↗</RouterLink>
        <button @click="go(i+1===sections.length ? 0 : i+2)">
          {{sections[i+1] ? sections[i+1].title+'　↓' : '回到封面　↑'}}
        </button>
      </div>
    </div>
  </div>
  <nav v-if="active" class="rail" aria-label="分区导航">
    <button v-for="(title,i) in ['封面',...sections.map(s=>s.title)]" :key="i"
      :aria-current="active===i?'location':undefined" @click="go(i)">
      <span>{{title}}</span><i/>
    </button>
  </nav>
</template>

<style scoped>
.flow {position:absolute;inset:0;overflow:auto;scroll-snap-type:y proximity;scrollbar-width:none;background:#233858;color:#fff2cc}
.scene {position:relative;min-height:100%;scroll-snap-align:start;outline:none}
.chapter {display:flex;flex-direction:column;border-top:1px solid #86cec447;padding: max(114px,15vh) 0 0}
.chapter:nth-child(odd){background:#203451}
.chapter :deep(.print-page){position:relative;inset:auto;flex:1;background:none}
.chapter :deep(.print-page:before),.chapter :deep(.print-page:after){display:none}
.chapter :deep(.print-scroll){overflow:visible;margin:0;align-items:center}
.chapter :deep(.print-main){scroll-margin-top:115px}
.chapter :deep(.print-layout){padding-block:3vh 6vh;margin:auto}
.tail {width:min(79vw,1140px);margin:0 auto 4vh;display:flex;justify-content:space-between;border-top:1px solid #fff2cc40;padding-top:12px;letter-spacing:.12em;color:#86cec4;font-size:14px}
.tail button,.tail a {padding:10px 0}
.tail :is(button,a):hover {color:#fff2cc}
.rail {position:absolute;right:2vw;top:50%;transform:translateY(-50%);z-index:2}
.rail button {display:flex;align-items:center;justify-content:flex-end;color:#fff2cc;gap:8px;padding:11px;width:100%}
.rail i {width:8px;height:8px;border:1px solid #86cec4;border-radius:50%}
.rail [aria-current] i {border-color:#e97d7f;background:#e97d7f;transform:scale(1.35)}
.rail span {position:absolute;right:26px;white-space:nowrap;pointer-events:none;background:#233858;opacity:0;font-size:13px}
.rail button:is(:hover,:focus-visible) span {opacity:1}
.rail button:is(:hover,:focus-visible) i {background:#fff2cc}
.flow:has(.chapter[data-active]):after {content:'';position:fixed;top:0;left:0;right:0;height:max(112px,14vh);background:linear-gradient(#233858 65%,transparent);pointer-events:none}
@media(max-width:850px){
  .chapter{padding-top:106px}
  .rail {right:0}
  .tail {width:83vw}
}
@media(prefers-reduced-motion:no-preference) {
  .flow {scroll-behavior:smooth}
  .rail i,.rail span {transition:.25s}
  @supports (animation-timeline:view()) {
    .front {view-timeline:--leave}
    .front :deep(.sky){animation:recede linear both;animation-timeline:--leave;animation-range:exit 0% exit 78%}
    .chapter {view-timeline:--chapter}
    .chapter :deep(.mast),.chapter :deep(.print-main){
      animation:arrive linear both;animation-timeline:--chapter;animation-range:entry 0% entry 68%
    }
    .chapter :deep(.print-main){animation-name:slide}
    @keyframes recede {to{translate:-15vw 18vh;scale:.6;opacity:0}}
    @keyframes arrive {from{translate:8vw 4vh;scale:.78;opacity:0}}
    @keyframes slide {from{translate:5vw 0;opacity:0}}
  }
}
</style>
