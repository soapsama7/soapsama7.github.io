// 站点结构：目录上的条目，也是主翻页序列的顺序。
//
// 全站现在长这样（箭头 = 按 → 的方向，竖线 = 挂靠）：
//
//   封面 → 目录 → 书架 → 关于
//                    │
//                    └─ 本編 → 旧稿              ← 来自 data/volumes.js
//                         │        │
//                         │        └─ 第1篇 → 第2篇 → …  ← 来自 data/article/旧稿/
//                         └─ （还是空的）
//
// 这张图不是手画的：第一行由本文件决定，第二行由 volumes.js 决定，
// 第三行是把 data/article/<册>/ 扫出来按日期倒序排的。
// 所以「加一篇文章」不用改这里，「加一册」只改 volumes.js。
//
// 想调顺序：调这个数组。
// 想加一页：数组里加一项，再去 router 和 views 里建那个页面。
// 页码不用手写，位置一变它自己就跟着变。
//
// children 表示「这一页下面还挂着一队子页」，值是数据源的名字
// （'volumes' → data/volumes.js 里的册）。没有 children 就是普通页面。
// 翻页时：子页排在父页后面，队首的左边回到父页。
//
// 这个文件和 data/volumes.js 是一对：
//   structure.js 回答"站点有哪些页面、按什么顺序、谁下面还挂着东西"
//   volumes.js   回答"文章分成哪几本、每本多厚"
// 都放在 data/ 下，约定是「data/ 放所有数据，一个类型一个文件；src/ 只放代码」。

export const contents = [
  {
    no: '第一帖',
    title: '书架',
    desc: '一册一册看：本編、旧稿，以及以后写的。',
    path: '/shelf',
    children: 'volumes'
  },
  {
    no: '第二帖',
    title: '关于',
    desc: '关于我、联系方式与站点信息。',
    path: '/colophon'
  }
]

// 目录本身算 01，目录里的第一条从 02 开始
export function pageOf (path) {
  if (path === '/contents') return '01'
  const at = contents.findIndex((item) => item.path === path)
  return at >= 0 ? String(at + 2).padStart(2, '0') : ''
}

// 某一页在主序列里的左右邻居。第一页的左边是目录，最后一页的右边是空。
export function neighbourOf (path) {
  const at = contents.findIndex((item) => item.path === path)
  if (at < 0) return { prev: '', next: '' }
  return {
    prev: at === 0 ? '/contents' : contents[at - 1].path,
    next: contents[at + 1] ? contents[at + 1].path : ''
  }
}
