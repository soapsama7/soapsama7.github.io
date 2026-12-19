<script setup>
import { ref, computed, nextTick } from 'vue'
import { playlist, asset } from '../../data/cover'
defineProps({ compact: Boolean, poster: Boolean })
const audio = ref(null)
const index = ref(0)
const current = computed(() => playlist[index.value])
const playing = ref(false)
const failed = ref(false)
const progress = ref(0)
async function play() {
  failed.value = false
  try { await audio.value.play() }
  catch (e) { if (e.name !== 'AbortError') failed.value = true }
}
async function skip(step) {
  index.value = (index.value + step + playlist.length) % playlist.length
  progress.value = 0
  await nextTick()
  audio.value.load()
  play()
}
function seek(e) {
  if (audio.value.duration) audio.value.currentTime = audio.value.duration * e.target.value / 100
}
</script>

<template>
  <aside v-if="current" :class="compact ? 'reader-audio' : 'music'" aria-label="音乐播放器">
    <audio ref="audio" :src="asset(current.src)" preload="metadata"
      @playing="playing = true" @pause="playing = false" @ended="skip(1)"
      @error="failed = true" @timeupdate="progress = audio.currentTime / audio.duration * 100 || 0"/>
    <button v-if="compact && playing" @click="audio.pause()" aria-label="暂停背景音乐">Ⅱ 暂停音乐</button>
    <template v-if="!compact">
    <i v-if="poster" class="record" :class="{spinning:playing}" aria-hidden="true"/>
    <img v-else :src="asset(current.image)" alt="">
    <div>
      <strong>{{ failed ? '无法播放' : '正在听' }}</strong>
      <span>{{current.title}} · {{current.artist}}</span>
      <input type="range" min="0" max="100" step="0.1" :value="progress" @input="seek" aria-label="播放进度">
      <div class="controls">
        <button aria-label="上一首" @click="skip(-1)">Ⅰ◀</button>
        <button :aria-label="playing ? '暂停' : '播放'" @click="playing ? audio.pause() : play()">{{playing ? 'Ⅱ' : '▶'}}</button>
        <button aria-label="下一首" @click="skip(1)">▶Ⅰ</button>
      </div>
    </div>
    </template>
  </aside>
</template>

<style scoped>
.record {width:clamp(44px,8vh,72px);aspect-ratio:1;border-radius:50%;border:1px solid #efe6c9aa;
  background:radial-gradient(circle,#263857 4%,#d76c69 5% 27%,transparent 28%),
  conic-gradient(transparent,#fff3 10%,transparent 20% 50%,#fff3 60%,transparent 70%),
  repeating-radial-gradient(circle,#14243d 0 2px,#384560 2px 3px)}
@media(prefers-reduced-motion:no-preference){
  .spinning {animation:spin 5s linear infinite}
  @keyframes spin {to{transform:rotate(360deg)}}
}
.music {position:absolute;top:2.6vh;left:3vw;display:flex;gap:14px;align-items:center;color:#fff2d9;
  text-shadow:0 1px 4px #100d1d;letter-spacing:.1em;font-size:clamp(12px,1.5vh,17px);z-index:5}
img {width:clamp(54px,10vh,100px);aspect-ratio:1;object-fit:cover;border-radius:4px;box-shadow:0 3px 9px #070c2244}
.music>div {width:11em}
span {display:block;font-size:.9em;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;margin-top:3px}
input {width:100%;margin:0;accent-color:#ffe7c3;cursor:pointer;height:16px;display:block}
.controls {display:flex;justify-content:space-between}
button {font:12px sans-serif;letter-spacing:-.15em;padding:5px 9px;text-shadow:inherit}
button:hover {color:#ffc681}
@media(max-height:680px),(max-width:650px){
.music {top:12px;left:5vw;font-size:12px;gap:10px}
img {width:46px}
.music>div {width:min(74vw,280px);display:grid;grid-template-columns:1fr auto}
span {grid-column:1}
input {grid-column:1/-1}
.controls {grid-column:2;grid-row:1/3;align-items:center}
button {padding:9px}
}
</style>
