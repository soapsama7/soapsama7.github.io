// 首次路由跳转前保存 index.html 中的站名，避免把分区名重复拼进标题。
const siteTitle = document.title
let pageTitle = siteTitle
let greetingTimer
let away = false

export function setPageTitle(page) {
  pageTitle = page ? page + ' ｜ ' + siteTitle : siteTitle
  if (!away && !greetingTimer) document.title = pageTitle
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTimeout(greetingTimer)
    away = true
    document.title = 'またね。'
  } else if (away) {
    away = false
    document.title = 'おかえり。'
    greetingTimer = setTimeout(() => {
      greetingTimer = undefined
      document.title = pageTitle
    }, 2000)
  }
})
