import { ref } from "vue";
import router from "./router";
import { moveOf } from "./utils/teams";

// 方向看两页在队伍里的关系：走到下一站就是前进，回上一站就是后退。
// 不记历史，所以刷新、直接输网址、从面包屑跳，方向都不会错。
export const direction = ref("forward");

router.afterEach((to, from) => {
  document.title = to.meta.chapter + ' ｜ 夜の手帖'
  // 首次进入没有"从哪来"，保持默认方向
  if (!from.matched.length) return;

  const move = moveOf(from.path, to.path);
  direction.value = move || (to.path === '/' ? 'back' : 'forward')
});
