// 翻页目标：就是这一页在队伍里的前后邻居。
// 规则只有一条，写在 utils/teams.js 里；这里只做一层薄薄的转发，
// 让其他文件继续用 nextOf / prevOf 这两个名字，不必关心内部怎么查。

import { neighboursOf } from './utils/teams'

export function nextOf (route) {
  return neighboursOf(route.path).next
}

export function prevOf (route) {
  return neighboursOf(route.path).prev
}
