<script setup>
import { ref, shallowRef } from 'vue'

const modal = ref(null)
const images = shallowRef([])
const index = ref(0)
const scale = ref(1)
const x = ref(0)
const y = ref(0)
let drag

function reset() {
  scale.value = 1
  x.value = y.value = 0
  drag = null
}
function step(n) {
  index.value = (index.value + n + images.value.length) % images.value.length
  reset()
}
function open(list, i) {
  images.value = list
  index.value = i
  reset()
  modal.value.showModal()
}
defineExpose({open})
function zoom(delta) {
  scale.value = Math.min(5, Math.max(1, scale.value + delta))
  if (scale.value === 1) reset()
}
function start(e) {
  if (!e.isPrimary || e.button !== 0) return
  e.currentTarget.setPointerCapture(e.pointerId)
  drag = {id:e.pointerId, x:e.clientX-x.value, y:e.clientY-y.value}
}
function move(e) {
  if (drag?.id !== e.pointerId || scale.value === 1) return
  x.value = e.clientX - drag.x
  y.value = e.clientY - drag.y
}
</script>

<template>
  <dialog ref="modal" aria-label="图片预览" @close="images=[]"
    @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
    <template v-if="images.length">
      <div class="canvas" @click.self="modal.close()" @wheel.prevent="zoom(-Math.sign($event.deltaY)*.25)">
        <img :src="images[index].src" :alt="images[index].alt" draggable="false"
          :style="{translate:x+'px '+y+'px',scale,cursor:scale>1?'grab':'zoom-in'}"
          @pointerdown="start" @pointermove="move" @lostpointercapture="drag=null"
          @dblclick="scale===1 ? zoom(1) : reset()">
      </div>
      <div class="controls">
        <button v-if="images.length>1" aria-label="上一张" @click="step(-1)">←</button>
        <span aria-live="polite">{{index+1}} / {{images.length}}</span>
        <button v-if="images.length>1" aria-label="下一张" @click="step(1)">→</button>
        <button aria-label="缩小" :disabled="scale===1" @click="zoom(-.5)">−</button>
        <button aria-label="重置缩放" @click="reset">{{Math.round(scale*100)}}%</button>
        <button aria-label="放大" :disabled="scale===5" @click="zoom(.5)">＋</button>
        <button aria-label="关闭图片预览" @click="modal.close()">×</button>
      </div>
    </template>
  </dialog>
</template>

<style scoped>
dialog {margin:auto;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:transparent;color:white;overflow:hidden}
dialog::backdrop {background:#101419ed}
.canvas {position:absolute;inset:0;display:grid;place-items:center;touch-action:none;overflow:hidden}
img {max-width:94vw;max-height:76dvh;user-select:none}
.controls {position:absolute;bottom:3%;left:50%;translate:-50%;display:flex;align-items:center;white-space:nowrap;background:#242a31;border-radius:30px;padding:3px 6px;font:14px system-ui}
.controls button {color:white;min-width:38px;height:42px;padding:0 6px}
.controls button:disabled {opacity:.4}
.controls button:hover {background:#ffffff20;border-radius:24px}
</style>
