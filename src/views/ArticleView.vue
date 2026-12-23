<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount, onUnmounted } from 'vue'
import { readPosition, savePosition } from '../utils/reading'
import { useRoute } from 'vue-router'
import { theme, themes, chooseTheme } from '../themes'
import ImageViewer from '../components/ImageViewer.vue'
import { getPost, formatDate, postsOf } from '../utils/posts'
import { cover, asset } from '../../data/cover'
import 'highlight.js/styles/github.css'
import 'katex/dist/katex.min.css'
import '../reader.css'

const route = useRoute()
const { volume, slug } = route.params
const post = getPost(volume, slug)
// 统计正文，排除代码、公式的双份渲染文本和提示块标签。
function countWords(html) {
  const node = document.createElement('template')
  node.innerHTML = html
  node.content.querySelectorAll('pre,.katex,.markdown-alert-title').forEach(el => el.remove())
  return node.content.textContent.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]|[\p{Script=Latin}\d]+/gu)?.length ?? 0
}
const words = countWords(post?.html || '')
const list = postsOf(volume)
const index = list.indexOf(post)
const page = Math.floor(Math.max(index,0)/5)+1
const back = post?.archived
  ? { name:'archive', query:{volume,p:page} }
  : { name:'volume', params:{volume}, query:{p:page} }
const article = ref(null)
const viewer = ref(null)
const headings = ref([])
const expanded = ref(false)
const active = ref(0)
const outline = ref(null)
const toolbar = ref(null)
const minLevel = ref(1)
const canDock = window.matchMedia('(min-width: 1400px)')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
function toTop() {
  window.scrollTo({top:0, behavior:reducedMotion.matches ? 'instant' : 'smooth'})
}
function updateDock() {
  expanded.value = canDock.matches && !wide.value
}
function followActive() {
  const menu = outline.value
  const item = menu?.querySelector('[aria-current]')
  if (!item || !menu.clientHeight) return
  menu.style.setProperty('--marker-y', item.offsetTop + 'px')
  menu.style.setProperty('--marker-height', item.offsetHeight + 'px')
  const y = item.offsetTop - menu.scrollTop
  if (y < 0 || y + item.offsetHeight > menu.clientHeight)
    menu.scrollTo({top:item.offsetTop - menu.clientHeight / 3, behavior:reducedMotion.matches ? 'instant' : 'smooth'})
}
watch([expanded,active], () => nextTick(followActive))

const progress = ref(0)
const showTop = ref(false)
const openBlocks = new Set()
let saveTimer
function remember() {
  clearTimeout(saveTimer)
  if (post && document.documentElement.scrollHeight > window.innerHeight)
    savePosition({ volume, slug }, progress.value, [...openBlocks])
}
function onScroll() {
  track()
  clearTimeout(saveTimer)
  saveTimer = setTimeout(remember, 300)
}
onBeforeUnmount(remember)
const key = 'journal.reader.v1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(key)) || {} } catch {}
const dark = ref(saved.dark ?? window.matchMedia('(prefers-color-scheme: dark)').matches)
const transparent = ref(saved.transparent === true)
const wide = ref(saved.wide === true)
watch(wide,updateDock)
const size = ref(Number.isInteger(saved.size) ? Math.max(14,Math.min(24,saved.size)) : 18)
watch([dark,transparent,wide,size], ([dark,transparent,wide,size]) => {
  try { localStorage.setItem(key,JSON.stringify({dark,transparent,wide,size})) } catch {}
})

function track() {
  showTop.value = window.scrollY > Math.min(480, window.innerHeight * .65)
  if (headings.value.length) {
    const threshold = toolbar.value.offsetHeight + 28
    let lo = 0, hi = headings.value.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (headings.value[mid].getBoundingClientRect().top <= threshold) lo = mid + 1
      else hi = mid
    }
    active.value = Math.max(0, lo - 1)
  }
  const height = document.documentElement.scrollHeight - window.innerHeight
  if (height > 0 && window.scrollY >= height - 1 && headings.value.length) active.value = headings.value.length - 1
  progress.value = height <= 0 || window.scrollY >= height - 1 ? 1 : Math.max(0,window.scrollY / height)
}
const resize = new ResizeObserver(track)
const menuResize = new ResizeObserver(followActive)
onUnmounted(() => {
  menuResize.disconnect()
  resize.disconnect()
  canDock.removeEventListener('change', updateDock)
  window.removeEventListener('scroll',onScroll)
  window.removeEventListener('pagehide',remember)
  window.removeEventListener('resize',track)
})
function jump(h) {
  if (!canDock.matches || wide.value) expanded.value = false
  h.scrollIntoView({block:'start'})
}
function decorateCode(pre, index) {
  const code = pre.querySelector('code')
  if (!code) return
  const lines = code.textContent.replace(/\n$/, '').split('\n').length
  const language = [...code.classList].find(c => c.startsWith('language-'))?.slice(9)
  const bar = document.createElement('div')
  bar.className = 'code-bar'
  const label = document.createElement('span')
  label.textContent = (language || 'text') + ' · ' + lines + ' 行'
  bar.append(label)
  pre.dataset.numbers = Array.from({length:lines}, (_, i) => i + 1).join('\n')
  pre.id = 'snippet-' + index
  if (lines > 20) {
    const fold = document.createElement('button')
    fold.setAttribute('aria-controls', pre.id)
    function render() {
      const open = openBlocks.has(index)
      pre.classList.toggle('folded', !open)
      fold.setAttribute('aria-expanded', String(open))
      fold.textContent = open ? '收起' : '展开全部'
    }
    fold.onclick = () => {
      if (openBlocks.has(index)) openBlocks.delete(index)
      else openBlocks.add(index)
      render()
      track()
      remember()
    }
    render()
    bar.append(fold)
  }
  const button = document.createElement('button')
  button.textContent = '复制'
  button.onclick = () => copy(button, code)
  bar.append(button)
  pre.before(bar)
}
async function copy(button, code) {
  try {
    await navigator.clipboard.writeText(code.textContent)
    button.textContent = '已复制'
  } catch {
    button.textContent = '请手动复制'
  }
  setTimeout(()=>{ button.textContent = '复制' },1800)
}
onMounted(()=>{
  window.addEventListener('scroll',onScroll,{ passive:true })
  window.addEventListener('pagehide',remember)
  window.addEventListener('resize',track)
  resize.observe(document.body)
  if (!post) return
  document.title = post.title + ' ｜ 夜の手帖'
  headings.value = [...article.value.querySelectorAll('h1,h2,h3,h4,h5,h6')]
  if (headings.value.length) {
    minLevel.value = Math.min(...headings.value.map(h => Number(h.tagName[1])))
    canDock.addEventListener('change', updateDock)
    updateDock()
    nextTick(() => {
      if (outline.value) menuResize.observe(outline.value)
    })
    track()
  }
  readPosition({volume, slug}).open.forEach(i => openBlocks.add(i))
  article.value.querySelectorAll('pre').forEach(decorateCode)
  const pictures = [...article.value.querySelectorAll('img')].filter(img => !img.closest('a'))
  pictures.forEach((img, i) => {
    img.tabIndex = 0
    img.setAttribute('role', 'button')
    img.setAttribute('aria-label', '放大图片 ' + (img.alt || i+1))
    img.onclick = () => viewer.value.open(pictures, i)
    img.onkeydown = event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        img.click()
      }
    }
  })
  track()
})
</script>

<template>
  <main class="reader" :class="{dark, transparent, wide}" :style="theme.readerStyle" @keydown.esc="expanded=false">
    <img v-if="transparent" class="reader-scenery" :src="asset(cover.readerBackground)" :style="{objectPosition: cover.position}" alt="">
    <header ref="toolbar">
      <RouterLink :to="back">← {{post?.archived ? '归档' : '文集'}}</RouterLink>
      <RouterLink to="/">封面</RouterLink>
      <button class="width-switch" :aria-pressed="wide" @click="wide=!wide">{{wide ? '标准宽度' : '宽版'}}</button>
      <button :aria-pressed="dark" :title="dark?'切换到亮色':'切换到深色'" @click="dark=!dark">{{dark ? '☾ 深色' : '☀ 亮色'}}</button>
      <button :aria-pressed="transparent" @click="transparent=!transparent">{{transparent ? '背景透明' : '背景不透明'}}</button>
      <button :disabled="size<=14" aria-label="减小字号" @click="size--">A−</button>
      <button :disabled="size>=24" aria-label="增大字号" @click="size++">A+</button>
      <button v-if="headings.length" class="toc-toggle" aria-controls="outline" :aria-expanded="expanded" @click="expanded=!expanded">
        ☰ 目录 <small>{{active+1}} / {{headings.length}}</small>
      </button>
      <label class="reader-palette">
        <i :style="{background:theme.swatch}" aria-hidden="true"/>
        <select aria-label="主题配色" :value="theme.id"
          @change="chooseTheme(themes.find(item => item.id === $event.target.value))">
          <option v-for="item in themes" :key="item.id" :value="item.id">{{item.name}}</option>
        </select>
      </label>
      <div class="reading-meter" role="progressbar" aria-label="阅读进度"
        :aria-valuenow="Math.round(progress*100)" :style="{'--ink-color':theme.swatch}">
        <i :style="{transform:'scaleX('+progress+')'}"/>
      </div>
    </header>
    <nav v-if="headings.length" v-show="expanded" id="outline" ref="outline" class="chapter-menu" aria-label="本文目录">
      <button v-for="(h,i) in headings" :key="i"
        :aria-current="active===i ? 'location' : undefined"
        :style="{paddingLeft: (1 + (h.tagName[1]-minLevel)*.9)+'em'}"
        @click="jump(h)">{{h.textContent}}</button>
    </nav>
    <div class="reader-body" @click="(!canDock.matches || wide) && (expanded=false)">
      <template v-if="post">
        <div class="article-date"><time>{{formatDate(post.date)}}</time></div>
        <h1>{{post.title}}</h1>
        <div class="byline">
          <span>{{words.toLocaleString()}} 字</span>
          <span>约 {{Math.max(1, Math.ceil(words / 350))}} 分钟</span>
          <RouterLink v-for="tag in post.tags" :key="tag" :to="{path:post.archived ? '/archive' : '/shelf',query:{tag}}"> #{{tag}}</RouterLink>
        </div>
        <article class="prose" :style="{fontSize:size+'px'}" ref="article" v-html="post.html"/>
        <div class="end-mark" aria-label="全文完">✦</div>
        <footer v-if="list[index-1] || list[index+1]">
          <template v-for="(p,i) in [list[index-1],list[index+1]]" :key="i">
            <RouterLink v-if="p" :to="{name:'article',params:{volume:p.volume,slug:p.slug}}">
              {{ i ? '下一篇 →' : '← 上一篇' }}<br>{{p.title}}
            </RouterLink>
            <span v-else/>
          </template>
        </footer>
      </template>
      <h1 v-else>找不到这一页</h1>
    </div>
    <button v-if="post && showTop" class="back-top"
      aria-label="返回顶部" title="返回顶部" @click="toTop">↑</button>
    <ImageViewer ref="viewer"/>
  </main>
</template>
