// 首次路由跳转前保存 index.html 中的站名，避免把分区名重复拼进标题。
const siteTitle = document.title
export function setPageTitle(page) {
  document.title = page ? page + ' ｜ ' + siteTitle : siteTitle
}
