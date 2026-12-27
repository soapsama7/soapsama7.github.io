<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps({items:Array, initial:Number, thumbnail:Function, article:Boolean})
const emit = defineEmits(['close','change'])
const index = ref(props.initial)
const photo = computed(() => props.items[index.value])
const dialog = ref(null)
const frame = ref(null)
const image = ref(null)
const failed = ref(false)
const zoom = ref(1)
const x = ref(0)
const y = ref(0)
const pointers = new Map()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let start, closing = false, animation, observer
const clamp = (value,limit) => Math.max(-limit,Math.min(limit,value))
function position(left,top) {
  const el = image.value
  const view = frame.value
  x.value = clamp(left,Math.max(0,(el.offsetWidth*zoom.value-view.clientWidth)/2))
  y.value = clamp(top,Math.max(0,(el.offsetHeight*zoom.value-view.clientHeight)/2))
}
// 保持光标或双指中点下的像素位置不变。
function scaleTo(value, point, previous=point) {
  if (closing) return
  animation?.cancel()
  const box = frame.value.getBoundingClientRect()
  const cx = box.left + box.width/2
  const cy = box.top + box.height/2
  const next = Math.max(1,Math.min(6,value))
  const ratio = next/zoom.value
  zoom.value = next
  if (!point) return position(x.value*ratio,y.value*ratio)
  position(point.clientX-cx-(previous.clientX-cx-x.value)*ratio,
           point.clientY-cy-(previous.clientY-cy-y.value)*ratio)
}
function pair() {
  const [a,b] = pointers.values()
  return {clientX:(a.clientX+b.clientX)/2, clientY:(a.clientY+b.clientY)/2,
    distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
}
function down(e) {
  if (e.button !== 0 || closing) return
  frame.value.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,e)
  start = pointers.size === 1 && zoom.value === 1 ? e : null
}
function drag(e) {
  const prev = pointers.get(e.pointerId)
  if (!prev || closing) return
  const before = pointers.size === 2 && pair()
  pointers.set(e.pointerId,e)
  if (before) {
    const after = pair()
    if (before.distance) scaleTo(zoom.value*after.distance/before.distance,after,before)
  } else if (pointers.size === 1 && zoom.value > 1) {
    position(x.value+e.clientX-prev.clientX,y.value+e.clientY-prev.clientY)
  }
}
function up(e) {
  if (!pointers.delete(e.pointerId)) return
  if (start && e.type === 'pointerup' && zoom.value === 1) {
    const dx = e.clientX-start.clientX
    if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(e.clientY-start.clientY)) move(dx<0 ? 1 : -1)
    else if (start.target === frame.value && Math.hypot(dx,e.clientY-start.clientY)<5) close()
  }
  start = null
}
function move(delta) {
  if (closing || props.items.length < 2) return
  pointers.clear()
  start = null
  scaleTo(1)
  failed.value = false
  index.value = (index.value+delta+props.items.length)%props.items.length
  emit('change',index.value)
}
function transition(out) {
  animation?.cancel()
  if (reduced.matches) return
  const img = image.value
  const rect = img.getBoundingClientRect()
  const target = props.thumbnail(index.value)?.getBoundingClientRect()
  let transform = 'scale(.94)'
  if (target && rect.width && rect.height) {
    const dx = target.left-rect.left+(target.width-rect.width)/2+x.value
    const dy = target.top-rect.top+(target.height-rect.height)/2+y.value
    transform = 'translate('+dx+'px,'+dy+'px) scale('+target.width*zoom.value/rect.width+','+target.height*zoom.value/rect.height+')'
  }
  const frames = [{transform,opacity:0.2},{transform:getComputedStyle(img).transform,opacity:1}]
  animation = img.animate(out ? frames.reverse() : frames,{duration:out ? 210 : 310,easing:'cubic-bezier(.2,.7,.3,1)'})
  return animation.finished.catch(()=>{})
}
async function close() {
  if (closing) return
  closing = true
  await transition(true)
  dialog.value?.close()
  emit('close',index.value)
}
onMounted(() => {
  dialog.value.showModal()
  observer = new ResizeObserver(() => position(x.value,y.value))
  observer.observe(frame.value)
  transition(false)
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <dialog ref="dialog" :class="{article}" :aria-label="article ? '图片预览' : '相册大图'" @cancel.prevent="close" @wheel.prevent
    @keydown.left.prevent="move(-1)" @keydown.right.prevent="move(1)"
    @keydown.+.prevent="scaleTo(zoom*1.35)" @keydown.-.prevent="scaleTo(zoom/1.35)">
    <div class="zoom-tools">
      <button aria-label="缩小" :disabled="zoom===1" @click="scaleTo(zoom/1.35)">−</button>
      <button aria-label="恢复原比例" @click="scaleTo(1)">{{Math.round(zoom*100)}}%</button>
      <button aria-label="放大" :disabled="zoom===6" @click="scaleTo(zoom*1.35)">＋</button>
      <button class="close" aria-label="关闭大图" @click="close">×</button>
    </div>
    <div class="frame" ref="frame" :class="{zoomed:zoom>1}"
      @pointerdown="down" @pointermove="drag" @pointerup="up" @pointercancel="up" @lostpointercapture="up"
      @wheel.prevent="scaleTo(zoom*Math.exp(-clamp($event.deltaY*($event.deltaMode ? .04 : .002),.5)), $event)"
      @dblclick="scaleTo(zoom>1 ? 1 : 2.5,$event)">
      <img ref="image" :key="index" :src="photo.src" :alt="photo.title" draggable="false"
        @error="failed=true" :class="{failed}"
        :style="{transform:'translate('+x+'px,'+y+'px) scale('+zoom+')'}">
      <p v-if="failed" role="status">图片加载失败</p>
    </div>
    <div class="caption">
      <button v-if="items.length>1" aria-label="上一张" @click="move(-1)">←</button>
      <span aria-live="polite"><span v-if="photo.title">{{photo.title}}</span> {{index+1}} / {{items.length}}</span>
      <button v-if="items.length>1" aria-label="下一张" @click="move(1)">→</button>
    </div>
  </dialog>
</template>

<style scoped>
dialog {color:var(--poster-type);background:transparent;border:0;padding:0;width:100%;max-width:none;height:100dvh;max-height:none;overflow:hidden}
dialog[open] {display:grid;grid-template-rows:auto minmax(0,1fr) auto}
dialog::backdrop {background:color-mix(in srgb,var(--poster-paper) 96%,transparent)}
.article {color:var(--ink)}
.article::backdrop {background:var(--surface)}
.failed {visibility:hidden}
.frame p {grid-area:1/1;pointer-events:none}
.frame img {grid-area:1/1}
.frame {display:grid;place-items:center;grid-template:100% / 100%;overflow:hidden;touch-action:none;user-select:none}
img {max-width:100%;max-height:100%;cursor:zoom-in}
.zoomed img {cursor:grab}
.zoomed:active img {cursor:grabbing}
.zoom-tools,.caption {display:flex;align-items:center;justify-content:center;padding:6px 2vw}
.zoom-tools {padding-top:max(6px,env(safe-area-inset-top))}
.caption {gap:2vw;padding-bottom:max(6px,env(safe-area-inset-bottom));text-align:center;font-size:14px;min-height:56px}
.caption>span {display:flex;align-items:center;gap:1em;min-width:0;white-space:nowrap}
.caption span span {white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
button {font-size:23px;min-width:44px;min-height:44px}
button:disabled {opacity:.35}
.zoom-tools button:nth-child(2) {font:16px Georgia;min-width:64px}
.close {position:absolute;right:2vw;font-size:30px}
@media(pointer:coarse) {
  dialog {overscroll-behavior:contain}
  .caption button,.zoom-tools button {touch-action:manipulation}
  .caption button:active,.zoom-tools button:active {opacity:.55}
}
@media(max-height:500px) and (orientation:landscape) {
  .zoom-tools,.caption {padding-block:0;min-height:44px}
  .caption span span {-webkit-line-clamp:1}
}
</style>
