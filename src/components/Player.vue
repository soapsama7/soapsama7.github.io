<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { asset } from '../../data/cover'
defineProps({ compact: Boolean })

const audio = ref(null)
const panel = ref(null)
const tracks = ref([])
const index = ref(-1)
const current = computed(() => tracks.value[index.value])
const playing = ref(false)
const brokenCover = ref(null)
const failedLinks = ref(new Set())
const pending = ref(false)
const note = ref('')
const query = ref('')
const modes = ['顺序播放','随机播放','单曲循环']
const key = 'journal.music.v1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(key)) || {} } catch {}
const volume = ref(saved.volume ?? .6)
const mode = ref(saved.mode || 0)
const time = ref(0)
const duration = ref(0)
const visible = computed(() => tracks.value.map((song,i) => ({song,i})).filter(({song}) =>
  (song.title + ' ' + song.artist).toLowerCase().includes(query.value.trim().toLowerCase())))
const fmt = s => Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0')
let timer, noticeTimer, serial = 0, lastSave = -1
function save() {
  if (!current.value) return
  try {
    localStorage.setItem(key, JSON.stringify({ id:current.value.id, time:time.value,
      volume:volume.value, mode:mode.value }))
  } catch {}
}
onMounted(async () => {
  let songs = []
  try {
    const res = await fetch(asset('music/playlist.json'))
    if (res.ok) songs = (await res.json()).songs || []
  } catch {}
  tracks.value = songs
  index.value = songs.findIndex(s => s.id === saved.id)
  time.value = current.value?.id === saved.id ? saved.time || 0 : 0
  duration.value = current.value?.duration || 0
  window.addEventListener('pagehide',save)
})
onUnmounted(() => {
  clearTimeout(timer)
  clearTimeout(noticeTimer)
  window.removeEventListener('pagehide',save)
})
function pause() {
  ++serial
  clearTimeout(timer)
  pending.value = playing.value = false
  audio.value.pause()
  save()
}
function next(step) {
  const n = tracks.value.length
  if (index.value < 0) return step < 0 ? n-1 : 0
  if (mode.value === 1 && n > 1) step = 1 + Math.floor(Math.random()*(n-1))
  return (index.value + step + n) % n
}
function select(i, failures = 0, resume = false) {
  const token = ++serial
  clearTimeout(timer)
  clearTimeout(noticeTimer)
  const el = audio.value
  const song = tracks.value[i]
  index.value = i
  if (!resume) time.value = 0
  duration.value = song.duration || 0
  pending.value = true
  playing.value = false
  note.value = failures ? '已跳过不可用曲目' : ''
  const fail = () => {
    if (token !== serial) return
    failedLinks.value.add(song.id)
    pause()
    if (failures < Math.min(3,tracks.value.length-1)) select(next(1), failures+1)
    else note.value = '连续播放失败，请换歌或稍后再试'
  }
  el.onloadedmetadata = () => {
    if (token !== serial) return
    if (Number.isFinite(el.duration)) duration.value = el.duration
    if (time.value && time.value < duration.value) el.currentTime = time.value
  }
  el.onerror = fail
  el.volume = volume.value
  el.src = 'https://music.163.com/song/media/outer/url?id=' + song.id + '.mp3'
  timer = setTimeout(fail, 15000)
  el.play().catch(err => {
    if (token !== serial) return
    if (err.name === 'NotAllowedError') { pause(); note.value = '请点击播放' }
    else fail()
  })
}
function started() {
  failedLinks.value.delete(current.value.id)
  clearTimeout(timer)
  noticeTimer = setTimeout(() => { note.value = '' }, 3500)
  pending.value = false
  playing.value = true
  save()
}
function tick() {
  if (!playing.value) return
  time.value = audio.value.currentTime
  const second = Math.floor(time.value)
  if (second !== lastSave && second % 5 === 0) { lastSave = second; save() }
}
function toggle() {
  if (playing.value || pending.value) pause()
  else if (!current.value) select(0)
  else select(index.value,0,true)
}
function seek(e) {
  time.value = +e.target.value
  if (audio.value.readyState) audio.value.currentTime = time.value
  save()
}
function openList() {
  panel.value.showModal()
  panel.value.querySelector('[aria-current]')?.scrollIntoView({block:'center'})
}
</script>

<template>
  <aside v-if="tracks.length" :class="compact ? 'reader-audio' : 'music'" :data-playing="playing || undefined" aria-label="音乐播放器">
    <audio ref="audio" @playing="started" @timeupdate="tick" @pause="playing=false"
      @ended="select(mode===2 ? index : next(1))"/>
    <button v-if="compact && (playing || pending)" @click="pause" aria-label="暂停背景音乐">Ⅱ 暂停音乐</button>
    <template v-if="!compact">
      <button class="disc" aria-label="展开歌单" @click="openList">
        <img v-if="current?.image && brokenCover !== current.id"
          :key="current.id" :src="asset(current.image)" alt="" referrerpolicy="no-referrer"
          @error="brokenCover=current.id">
        <i v-else-if="!current" class="record"/>
        <i v-else class="missing" aria-hidden="true">♪</i>
      </button>
      <div>
        <button class="label" aria-haspopup="dialog" @click="openList">
          正在听
          <i v-if="playing" class="wave" aria-hidden="true"><i/><i/><i/><i/><i/></i>
          <svg v-else width="15" height="14" viewBox="0 0 15 14" stroke="currentColor" stroke-linecap="round" aria-hidden="true">
            <path d="M1 3l13-.4M1 7h12M1 11l8-.3"/>
          </svg>
        </button>
        <span v-if="current" :title="current.title+' · '+current.artist">{{current.title}} · {{current.artist}}</span>
        <span v-else>选择歌曲 · {{tracks.length}} 首</span>
        <input class="seek" type="range" min="0" :max="duration || 1" :disabled="!duration" step=".1"
          :style="{ '--played': (duration ? Math.min(100,100*time/duration) : 0) + '%' }"
          :value="time" @input="seek" aria-label="播放进度" :aria-valuetext="fmt(time)+' / '+fmt(duration)">
        <div class="controls">
          <button aria-label="上一首" @click="select(next(-1))">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l-.4 14M19 5Q12 8 8 12L19 19Z"/></svg>
          </button>
          <button :aria-label="playing || pending ? '暂停' : '播放'" @click="toggle">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path v-if="pending" stroke-width="3" d="M5 12h.1m6.9 0h.1m6.9 0h.1"/>
              <path v-else-if="playing" stroke-width="3" d="M8 5l-.4 14M16 5l.3 14"/>
              <path v-else d="M6 3.5Q14 7 20 12L6.5 20Q6 12 6 3.5Z"/>
            </svg>
          </button>
          <button aria-label="下一首" @click="select(next(1))">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 5l.4 14M5 5Q12 8 16 12L5 19Z"/></svg>
          </button>
        </div>
        <small v-if="note" role="status">{{note}}</small>
      </div>
      <dialog ref="panel" aria-label="歌单" @keydown.stop @click.self="panel.close()" @close="query=''">
        <section>
          <header>
            <b>歌单</b><em>PLAYLIST</em>
            <button aria-label="关闭歌单" @click="panel.close()">✕</button>
          </header>
          <div v-if="current" class="now">
            <img v-if="current.image && brokenCover !== current.id" :key="current.id" :src="asset(current.image)" referrerpolicy="no-referrer" alt="" @error="brokenCover=current.id">
            <i v-else class="missing" aria-hidden="true">♪</i>
            <div><b>{{current.title}}</b><span>{{current.artist}}</span><time>{{fmt(time)}} / {{fmt(duration)}}</time></div>
            <button @click="toggle">{{playing || pending ? '暂停' : '播放'}}</button>
          </div>
          <div v-else class="idle"><i class="record" aria-hidden="true"/><div><b>选择一首歌</b><span>从下面的曲目开始播放</span></div></div>
          <div class="settings">
            <button @click="mode=(mode+1)%3;save()">{{modes[mode]}} ↻</button>
            <label>音量<input class="seek" :style="{'--played':volume*100+'%'}" aria-label="音量" type="range" min="0" max="1" step=".01" v-model.number="volume" @input="audio.volume=+$event.target.value" @change="save"></label>
          </div>
          <div class="search">
            <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
              <circle cx="8" cy="8" r="6"/><path d="M12 12l6 6"/>
            </svg>
            <input type="search" v-model="query" placeholder="搜索歌名或歌手" aria-label="搜索歌单">
          </div>
          <div class="songs">
            <div class="track" v-for="{song,i} in visible" :key="song.id">
            <button :aria-current="i===index?'true':undefined" @click="select(i)">
              <em>{{String(i+1).padStart(2,'0')}}</em>
              <div>{{song.title}}<span>{{song.artist}}</span></div>
              <i v-if="i===index && playing" class="wave" aria-hidden="true"><i/><i/><i/><i/><i/></i>
              <time>{{fmt(song.duration)}}</time>
            </button>
            <a v-if="failedLinks.has(song.id)" :href="'https://music.163.com/song?id='+song.id"
              target="_blank" rel="noopener noreferrer" :aria-label="'在网易云打开'+song.title"
              @click="pause">网易云 ↗</a>
            </div>
            <p v-if="!visible.length">没有匹配的歌曲</p>
          </div>
          <footer><a href="https://music.163.com/playlist?id=928530170" target="_blank" rel="noopener">网易云音乐 ↗</a>{{note || visible.length+' 首'}}</footer>
        </section>
      </dialog>
    </template>
  </aside>
</template>
<style scoped>
.disc {width:clamp(44px,8vh,72px);flex:none}
.missing {display:grid;place-items:center;aspect-ratio:1;background:var(--poster-accent);color:var(--poster-paper);font-size:24px;border-radius:4px}
.disc img,.record {width:100%;display:block}
.record {aspect-ratio:1;border-radius:50%;border:1px solid #efe6c9aa;
  background:radial-gradient(circle,#263857 4%,var(--poster-planet) 5% 27%,transparent 28%),
  conic-gradient(transparent,#fff3 10%,transparent 20% 50%,#fff3 60%,transparent 70%),
  repeating-radial-gradient(circle,#14243d 0 2px,#384560 2px 3px)}
@media(prefers-reduced-motion:no-preference){
  .disc img {animation:cover-in .25s ease-out}
  @keyframes cover-in {from{opacity:0;transform:scale(.94)}}
}
.music {position:absolute;top:2.6vh;left:3vw;display:flex;gap:14px;align-items:center;color:var(--poster-type);
  text-shadow:0 1px 3px var(--poster-paper);letter-spacing:.1em;font-size:clamp(12px,1.5vh,17px);z-index:5}
img {width:clamp(54px,10vh,100px);aspect-ratio:1;object-fit:cover;border-radius:4px;box-shadow:0 3px 9px #070c2244}
.music>div {width:15em;min-width:0}
span {display:block;font-size:.9em;text-overflow:ellipsis;overflow:hidden;white-space:nowrap;margin-top:3px}
input {width:100%;margin:0;accent-color:var(--poster-accent);cursor:pointer;height:16px;display:block}
.controls {display:flex;justify-content:space-between}
.controls button {display:grid;place-items:center;min-width:34px;min-height:28px}
.controls svg {width:18px;fill:currentColor;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round;stroke-linecap:round}
.controls button:nth-child(2) svg {width:21px}
.label {display:flex;align-items:center;gap:10px}
.label svg,.wave {color:var(--poster-accent)}
.wave {display:flex;align-items:center;gap:2px;height:14px}
.wave i {width:2px;height:14px;border-radius:2px;background:currentColor}
.wave i:nth-child(1) {height:7px;animation-delay:-.3s}
.wave i:nth-child(2) {height:12px;animation-delay:-.6s}
.wave i:nth-child(3) {height:9px;animation-delay:-.1s}
.wave i:nth-child(5) {height:8px;animation-delay:-.45s}
.seek {
  appearance:none;color:var(--poster-accent);height:18px;
  background:linear-gradient(to right,currentColor var(--played),color-mix(in srgb,currentColor 26%,transparent) var(--played)) center/100% 2px no-repeat
}
.seek:disabled {cursor:default}
.seek::-webkit-slider-thumb {appearance:none;width:10px;height:10px;background:currentColor;border-radius:50%;opacity:var(--dot,0)}
.seek::-moz-range-thumb {width:10px;height:10px;border:0;background:currentColor;border-radius:50%;opacity:var(--dot,0)}
.seek:enabled:is(:hover,:focus-visible,:active) {--dot:1}
@media(pointer:coarse) {.seek:enabled {--dot:1}}
@media(prefers-reduced-motion:no-preference) {
  .wave i {animation:pulse-bar .72s ease-in-out infinite alternate}
  @keyframes pulse-bar {from{scale:1 .3}to{scale:1 1}}
  .seek::-webkit-slider-thumb {transition:opacity .16s}
  .seek::-moz-range-thumb {transition:opacity .16s}
  .controls svg {transition:scale .16s}
  .controls button:active svg {scale:.86}
}
button {font:12px sans-serif;letter-spacing:-.15em;padding:5px 9px;text-shadow:inherit}
button:hover {color:var(--poster-highlight)}
@media(max-height:680px),(max-width:650px){
.music {top:12px;left:5vw;font-size:12px;gap:10px}
img {width:46px}
.music>div {width:min(calc(90vw - 66px),280px);display:grid;grid-template-columns:minmax(0,1fr) auto}
.disc {width:clamp(44px,14vw,56px)}
span {grid-column:1}
input {grid-column:1/-1}
.controls {grid-column:2;grid-row:1/3;align-items:center}
.controls button {min-width:39px;min-height:40px}
.music>div>input {height:22px;touch-action:pan-y}
button {padding:9px}
}

.disc,.label {padding:0;letter-spacing:.12em;font:inherit;font-weight:bold;text-align:left}
small {grid-column:1/-1;color:var(--poster-highlight)}
dialog {
  --line:color-mix(in srgb,var(--poster-accent) 27%,transparent);
  position:fixed;inset:0;margin:auto;width:min(460px,92vw);max-height:96dvh;
  padding:0;background:var(--poster-paper);color:var(--poster-type);text-shadow:none;
  border:1px solid var(--poster-accent);box-shadow:0 18px 64px #12132833;font-size:14px;letter-spacing:.04em
}
dialog::backdrop {background:#10142a75}
@media(prefers-reduced-motion:no-preference){
  dialog[open] {animation:sleeve-in .26s cubic-bezier(.2,.7,.2,1)}
  dialog[open]::backdrop {animation:shade-in .22s ease-out}
  @keyframes sleeve-in {from{opacity:0;translate:0 14px}}
  @keyframes shade-in {from{opacity:0}}
}
section {display:flex;flex-direction:column;height:min(680px,88dvh);padding:16px clamp(16px,4vw,26px);gap:10px}
header,.now,.settings,footer,label,.songs button {display:flex;align-items:center;justify-content:space-between;gap:10px}
header,footer,.now span,.idle span {color:var(--poster-accent)}
header {border-bottom:1px solid currentColor;padding-bottom:6px}
header b {font-size:22px;letter-spacing:.18em;color:var(--poster-type)}
header em {margin-right:auto;font:italic 12px Georgia,serif;letter-spacing:.22em}
dialog button {font:inherit;letter-spacing:inherit;padding:8px 0}
header button {width:32px;margin-right:-8px}
.idle,.now {display:flex;align-items:center;gap:16px;padding-top:6px}
.idle .record,.now img,.now .missing {width:clamp(48px,9dvh,76px);flex:none}
.idle b,.now b {font-size:17px}
.now button {color:var(--poster-accent);border-bottom:1px solid currentColor;padding:4px 0}
.settings {border-bottom:1px solid var(--line);font-size:13px}
.now div,.songs div {flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:left;line-height:1.45}
.now div {font-size:12px}
.songs div {font-size:14px}
label,footer {font-size:12px}
label input {width:96px;--dot:1}
.search {display:flex;align-items:center;gap:10px;border-bottom:1px solid var(--poster-accent);color:var(--poster-accent)}
.search:focus-within {color:var(--poster-highlight);border-color:currentColor}
input[type=search] {height:36px;min-width:0;flex:1;cursor:text;background:transparent;color:var(--poster-type);border:0;outline:none;font:inherit}
input::placeholder {color:color-mix(in srgb,var(--poster-type) 67%,transparent)}
.songs {overflow:auto;flex:1;overscroll-behavior:contain}
.track {display:flex;align-items:center;border-bottom:1px solid var(--line)}
.track a {color:var(--poster-accent);font-size:12px;padding:12px 4px;white-space:nowrap}
.track a:hover {text-decoration:underline}
.songs button {flex:1;min-width:0;padding:10px 8px}
.songs button:hover {background:color-mix(in srgb,var(--poster-accent) 6%,transparent)}
.songs button[aria-current] {
  color:var(--poster-highlight);box-shadow:inset 2px 0 currentColor;
  background:color-mix(in srgb,currentColor 9%,transparent)
}
.songs .wave {color:inherit}
.songs em {width:30px;font:italic 16px Georgia,serif;text-align:left}
time {font:12px var(--mono);letter-spacing:.02em}
.now time {display:block;margin-top:6px}
footer {border-top:1px solid var(--poster-accent);padding-top:12px}
.songs span {opacity:.76}
@media(pointer:coarse),(max-width:650px){
  input[type=search] {font-size:16px;height:42px}
  .seek {touch-action:pan-y}
  .settings .seek {height:36px}
  .settings button,.now button {min-height:42px}
  .controls button {min-width:40px;min-height:40px}
  .controls svg {width:20px}
  .songs button {gap:7px}
  .songs em {width:28px;flex:none}
  .track a {padding:12px 2px}
  header button {min-width:40px;min-height:38px}
  .songs button {min-height:54px}
}
@media(max-width:579px) {
  dialog {
    inset:auto 0 0;width:100%;max-width:none;max-height:94dvh;
    border:0;border-top:1px solid var(--poster-accent);border-radius:18px 18px 0 0
  }
  section {height:min(740px,86dvh);padding:12px 5vw max(15px,env(safe-area-inset-bottom));gap:6px}
  .idle,.now {gap:12px}
  .label {min-height:24px}
  .songs {scroll-padding-block:8px}
  .songs button {padding-inline:5px}
  .settings {flex-wrap:wrap;gap:4px}
  .settings label {gap:6px}
  .settings input {width:min(28vw,110px)}
  .controls button {padding-inline:6px}
  .music>div>input {height:24px}
  @media(prefers-reduced-motion:no-preference) {
    dialog[open] {animation:sheet-in .24s ease-out}
    @keyframes sheet-in {from{translate:0 36px;opacity:0}}
  }
}
@media(max-height:500px) and (min-width:580px){
  dialog {width:min(760px,94vw)}
  section {display:grid;grid-template-columns:40% minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) auto;
    gap:6px 20px;padding:8px 16px;height:92dvh}
  header,.now,.settings,footer {grid-column:1}
  header {grid-row:1}
  .now {grid-row:2}
  .idle {grid-area:2/1;display:grid;justify-items:center;gap:9px;color:var(--poster-accent);font-size:12px}
  .idle .record {width:clamp(44px,22dvh,96px)}
  .settings {grid-row:3;flex-wrap:wrap;align-content:center;gap:4px}
  footer {grid-row:4;flex-wrap:wrap}
  .search {grid-column:2;grid-row:1;min-width:0}
  .songs {grid-column:2;grid-row:2/-1}
}
@media(max-height:500px) and (max-width:579px){
  section {height:92dvh;padding:6px 14px;gap:2px}
  .idle,.now {display:none}
  header {padding-bottom:0}
  footer {padding-top:4px}
  section:focus-within:has(input[type=search]:focus) .settings {display:none}
}
</style>
