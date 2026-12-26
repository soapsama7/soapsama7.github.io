function markTitle(key) {
  const title = document.querySelector('[data-story="' + CSS.escape(key) + '"]')
  if (!title) return
  const rect = title.getBoundingClientRect()
  const top = document.querySelector('.reader header')?.getBoundingClientRect().bottom ?? 0
  const singleLine = rect.height <= parseFloat(getComputedStyle(title).lineHeight) + 4
  if (singleLine && rect.width && rect.top >= top && rect.bottom <= innerHeight) {
    title.style.viewTransitionName = 'story-title'
    return title
  }
}

export function connectReadingViews(router) {
  const desktop = matchMedia('(min-width: 721px) and (prefers-reduced-motion: no-preference)')
  router.beforeResolve((to, from) => {
    const entering = from.name === 'cover' && to.name === 'article'
    const leaving = from.name === 'article' && to.name === 'cover'
    if (!(entering || leaving) || !desktop.matches || !document.startViewTransition ||
        document.documentElement.classList.contains('reading-transition')) return

    const { volume, slug } = (entering ? to : from).params
    const key = volume + '/' + slug
    const root = document.documentElement
    const oldTitle = markTitle(key)
    let newTitle
    root.classList.add('reading-transition')

    // 先截取当前页，再放行路由，等滚动位置恢复后截取下一页。
    return new Promise(proceed => {
      const transition = document.startViewTransition(async () => {
        proceed()
        // 路由提交、Vue 更新和 scrollBehavior 都在本轮微任务中完成。
        await new Promise(resolve => setTimeout(resolve, 0))
        // 返回列表时直接展示整页，避免条目再次依次入场。
        if (leaving) {
          for (const row of document.querySelectorAll('.chapter[data-active] .entries li')) {
            row.getAnimations().forEach(animation => animation.finish())
          }
        }
        if (oldTitle) newTitle = markTitle(key)
      })
      transition.finished.finally(() => {
        oldTitle?.style.removeProperty('view-transition-name')
        newTitle?.style.removeProperty('view-transition-name')
        root.classList.remove('reading-transition')
      })
    })
  })
}
