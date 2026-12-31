<script setup>
import { ref, watch, nextTick, onMounted, onBeforeUnmount, onUnmounted } from 'vue'
import { readPosition, savePosition } from '../utils/reading'
import { useRoute, useRouter } from 'vue-router'
import { theme } from '../composables/themes'
import { setPageTitle } from '../utils/pageTitle'
import ImageViewer from '../components/ImageViewer.vue'
import { getPost, formatDate, postsOf } from '../utils/posts'
import SiteBackground from '../components/SiteBackground.vue'
import { transparent } from '../composables/background'
import 'highlight.js/styles/github.css'
import 'katex/dist/katex.min.css'
import '../styles/reader.css'

const route = useRoute()
const router = useRouter()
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
function switchArticle(event) {
  if (!post || !['ArrowLeft','ArrowRight'].includes(event.key) || event.defaultPrevented ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      event.target.closest?.('input,textarea,select,[contenteditable]') || document.querySelector('dialog[open]')) return
  const previous = event.key === 'ArrowLeft'
  const target = list[index + (previous ? -1 : 1)]
  if (target) router.push({name:'article',params:{volume:target.volume,slug:target.slug}})
  else if (previous) router.push(back)
}
const article = ref(null)
const viewer = ref(null)
const headings = ref([])
const expanded = ref(false)
const active = ref(0)
const outline = ref(null)
const toolbar = ref(null)
const barHidden = ref(false)
let lastScroll = 0
const linkNotice = ref('')
let noticeTimer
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
  const y = Math.max(0, window.scrollY)
  if (y < 60 || Math.abs(y - lastScroll) >= 12) {
    barHidden.value = y > 75 && y > lastScroll
    lastScroll = y
  }
  track()
  clearTimeout(saveTimer)
  saveTimer = setTimeout(remember, 300)
}
onBeforeUnmount(remember)
const key = 'journal.reader.v1'
let saved = {}
try { saved = JSON.parse(localStorage.getItem(key)) || {} } catch {}
const dark = ref(saved.dark ?? window.matchMedia('(prefers-color-scheme: dark)').matches)
const wide = ref(saved.wide === true)
watch(wide,updateDock)
const size = ref(Number.isInteger(saved.size) ? Math.max(14,Math.min(24,saved.size)) : 18)
watch([dark,wide,size], ([dark,wide,size]) => {
  try { localStorage.setItem(key,JSON.stringify({...saved,dark,wide,size})) } catch {}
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
  clearTimeout(noticeTimer)
  menuResize.disconnect()
  resize.disconnect()
  canDock.removeEventListener('change', updateDock)
  window.removeEventListener('keydown',switchArticle)
  window.removeEventListener('scroll',onScroll)
  window.removeEventListener('pagehide',remember)
  window.removeEventListener('resize',track)
})
function jump(h) {
  if (!canDock.matches || wide.value) expanded.value = false
  h.scrollIntoView({block:'start'})
}
function headingKey(text) {
  return text.trim().toLowerCase().replace(/[^\p{L}\p{N}_-]+/gu,'-').replace(/^-+|-+$/g,'') || 'section'
}
function linkHeadings() {
  const urls = new Map()
  for (const heading of headings.value) {
    const title = heading.textContent.trim()
    const base = headingKey(title)
    let key = base
    for (let n=2; urls.has(key); n++) key = base + '-' + n
    heading.id = 'heading-' + key
    const href = router.resolve({path:route.path,query:{heading:key}}).href
    urls.set(key,href)
    const link = document.createElement('a')
    link.className = 'section-link'
    link.href = href
    link.title = '复制本节链接'
    link.setAttribute('aria-label','复制本节链接 ' + title)
    link.onclick = async event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      try {
        await navigator.clipboard.writeText(link.href)
        linkNotice.value = '已复制本节链接'
      } catch {
        linkNotice.value = '请长按或右键复制链接'
      }
      clearTimeout(noticeTimer)
      noticeTimer = setTimeout(() => { linkNotice.value = '' },2000)
    }
    heading.append(link)
  }
  // 让 Markdown 的 [跳到某节](#标题) 留在当前文章内，避免被哈希路由当成站点地址。
  for (const link of article.value.querySelectorAll('a[href^="#"]:not(.section-link)')) {
    const target = link.getAttribute('href').slice(1)
    if (!target || target.startsWith('/')) continue
    let key
    try { key = headingKey(decodeURIComponent(target)) } catch { continue }
    if (!urls.has(key)) continue
    link.href = urls.get(key)
    link.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      jump(document.getElementById('heading-' + key))
    }
  }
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
  window.addEventListener('keydown',switchArticle)
  window.addEventListener('scroll',onScroll,{ passive:true })
  window.addEventListener('pagehide',remember)
  window.addEventListener('resize',track)
  // 首次排版完成后由 ResizeObserver 统一更新进度和目录，避免装饰代码块前后重复测量。
  resize.observe(document.body)
  if (!post) return
  setPageTitle(post.title)
  headings.value = [...article.value.querySelectorAll('h1,h2,h3,h4,h5,h6')]
  if (headings.value.length) {
    linkHeadings()
    minLevel.value = Math.min(...headings.value.map(h => Number(h.tagName[1])))
    canDock.addEventListener('change', updateDock)
    updateDock()
    nextTick(() => {
      if (outline.value) menuResize.observe(outline.value)
    })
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
})
</script>

<template>
  <main class="reader" :class="{dark, transparent, wide}" :style="theme.readerStyle" @keydown.esc="expanded=false">
    <SiteBackground/>
    <header ref="toolbar" :class="{ 'bar-hidden': barHidden }">
      <RouterLink :to="back">← {{post?.archived ? '归档' : '文章'}}</RouterLink>
      <RouterLink to="/">封面</RouterLink>
      <button class="width-switch" :aria-pressed="wide" @click="wide=!wide">{{wide ? '标准宽度' : '宽版'}}</button>
      <button :aria-pressed="dark" :title="dark?'切换到亮色':'切换到深色'" @click="dark=!dark">{{dark ? '☾ 深色' : '☀ 亮色'}}</button>
      <button :aria-pressed="transparent" @click="transparent=!transparent">{{transparent ? '背景透明' : '背景不透明'}}</button>
      <button :disabled="size<=14" aria-label="减小字号" @click="size--">A−</button>
      <button :disabled="size>=24" aria-label="增大字号" @click="size++">A+</button>
      <button v-if="headings.length" class="toc-toggle" aria-controls="outline" :aria-expanded="expanded" @click="expanded=!expanded">
        <span aria-hidden="true">☰ </span>目录 <small>{{active+1}} / {{headings.length}}</small>
      </button>
      <div class="reading-meter" role="progressbar" aria-label="阅读进度"
        :aria-valuenow="Math.round(progress*100)" :style="{'--ink-color':theme.swatch}">
        <i :style="{transform:'scaleX('+progress+')'}"/>
      </div>
    </header>
    <nav v-if="headings.length" v-show="expanded" id="outline" ref="outline" class="chapter-menu" aria-label="本文目录">
      <button v-for="(h,i) in headings" :key="i"
        :aria-current="active===i ? 'location' : undefined"
        :style="{ '--depth': h.tagName[1] - minLevel }"
        @click="jump(h)">{{h.textContent}}</button>
    </nav>
    <div class="reader-body" @click="(!canDock.matches || wide) && (expanded=false)">
      <template v-if="post">
        <div class="article-date">
          <time v-if="post.date">{{formatDate(post.date)}}</time>
          <b v-if="post.draft">草稿</b>
          <svg class="title-petals" viewBox="0 0 120 48" aria-hidden="true">
            <path d="M3 36Q20 45 50 32T106 11" fill="none" stroke="currentColor" stroke-dasharray="1 5" stroke-linecap="round" opacity=".38"/>
            <path d="M29 20Q34 10 45 12L42 15L46 16Q41 22 29 20Z" opacity=".65"/>
            <path d="M65 32Q73 15 87 17L84 21L89 22Q82 33 65 32Z"/>
            <path d="M96 4Q106 3 113 12L109 11L110 15Q99 13 96 4Z" fill="var(--red)" opacity=".72"/>
          </svg>
        </div>
        <h1>{{post.title}}</h1>
        <div class="byline">
          <span>{{words.toLocaleString()}} 字</span>
          <span>约 {{Math.max(1, Math.ceil(words / 350))}} 分钟</span>
          <span v-for="tag in post.tags" :key="tag" class="article-tag">#{{tag}}</span>
        </div>
        <article class="prose" :style="{fontSize:size+'px'}" ref="article" v-html="post.html"/>
        <footer>
          <div class="end-mark" role="separator" aria-label="全文完">
            <svg viewBox="0 0 78 36" aria-hidden="true">
              <path d="M5 14Q10 4 21 6L18 9L22 10Q17 16 5 14Z" opacity=".55"/>
              <path d="M24 30Q30 12 46 12L43 17L48 16Q43 29 24 30Z"/>
              <path d="M53 7Q65 6 72 17L67 16L68 20Q57 17 53 7Z" fill="var(--red)" opacity=".75"/>
            </svg>
          </div>
          <nav v-if="list.length>1" aria-label="相邻文章">
            <template v-for="(p,i) in [list[index-1],list[index+1]]" :key="i">
              <RouterLink v-if="p" :class="{next:i}" :to="{name:'article',params:{volume:p.volume,slug:p.slug}}">
                <small>
                  <svg viewBox="0 0 32 12" aria-hidden="true"><path d="M32 6H2l6-5M2 6l6 5"/></svg>
                  {{ i ? '下一篇' : '上一篇' }}
                </small>
                <span>{{p.title}}</span>
                <time>{{formatDate(p.date)}}</time>
              </RouterLink>
            </template>
          </nav>
          <RouterLink class="return-list" :to="back">
            <svg viewBox="0 0 18 14" aria-hidden="true"><path d="M0 2h2m3 0h13M0 7h2m3 0h13M0 12h2m3 0h9"/></svg>
            返回{{post.archived ? '归档' : '文章'}}
          </RouterLink>
        </footer>
      </template>
    </div>
    <button v-if="post && showTop" class="back-top"
      aria-label="返回顶部" title="返回顶部" @click="toTop">↑</button>
    <div class="link-notice" role="status">{{linkNotice}}</div>
    <ImageViewer ref="viewer"/>
  </main>
</template>
