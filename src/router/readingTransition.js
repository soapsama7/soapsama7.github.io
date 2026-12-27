import { nextTick } from 'vue'

export const loadReader = () => import('../views/ArticleView.vue')

export function connectReadingViews(router) {
  const desktop = matchMedia('(min-width: 721px)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let warmed = false
  let veil

  router.afterEach((to, from, failure) => {
    if (failure) return
    veil?.remove()

    // 首页空闲时加载阅读组件和样式，失败时仍由正常导航处理。
    if (to.name === 'cover' && !warmed && (desktop.matches || to.query.section === 'shelf') && !navigator.connection?.saveData) {
      warmed = true
      const warm = () => loadReader().then(async () => {
        const { published } = await import('../utils/posts')
        if (published.some(post => post.html.includes('class="katex"'))) {
          for (const font of ['16px KaTeX_Main', 'italic 16px KaTeX_Math', '16px KaTeX_AMS']) {
            document.fonts.load(font).catch(() => {})
          }
        }
      }).catch(() => { warmed = false })
      if (to.query.section === 'shelf') warm()
      else if (window.requestIdleCallback) window.requestIdleCallback(warm, { timeout: 1200 })
      else setTimeout(warm, 300)
    }

    const entering = from.name === 'cover' && to.name === 'article'
    const leaving = from.name === 'article' && to.name === 'cover'
    if ((!entering && !leaving) || reduced.matches) return

    // 只淡出上一页的纸色，不截取页面，也不阻塞导航或滚动恢复。
    const previous = document.querySelector(entering ? '.stage' : '.reader')
    if (!previous) return
    const layer = document.createElement('div')
    layer.className = 'reading-veil'
    layer.style.backgroundColor = getComputedStyle(previous).backgroundColor
    veil = layer
    document.body.append(layer)
    layer.addEventListener('animationend', () => layer.remove(), { once: true })
    layer.addEventListener('animationcancel', () => layer.remove(), { once: true })

    if (leaving) nextTick(() => {
      for (const row of document.querySelectorAll('.chapter[data-active] .entries li')) {
        row.getAnimations().forEach(animation => animation.finish())
      }
    })
  })
}
