import { ref } from "vue";
import router from "./router";
import { moveOf } from "./utils/teams";

// 首次路由跳转前保存 index.html 中的站名，避免把分区名重复拼进标题。
export const siteTitle = document.title
export function setPageTitle(page) {
  document.title = page ? page + ' ｜ ' + siteTitle : siteTitle
}

// 方向看两页在队伍里的关系：走到下一站就是前进，回上一站就是后退。
// 不记历史，所以刷新、直接输网址、从面包屑跳，方向都不会错。
export const direction = ref("forward");

router.afterEach((to, from) => {
  if (to.path !== from.path || !from.matched.length) setPageTitle(to.meta.chapter)
  // 首次进入没有"从哪来"，保持默认方向
  if (!from.matched.length) return;

  const move = moveOf(from.path, to.path);
  direction.value = move || (to.path === '/' ? 'back' : 'forward')
});
