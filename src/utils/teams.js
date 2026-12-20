// 全站的页面按「队伍」管理，翻页只有一条规则：
//
//   在队伍里找到自己 —— 后面有人就是下一页，没人到头；
//                    前面有人就是上一页，没人就回到挂靠的那一页。
//
// 队伍是怎么拼出来的（这里只负责"拼"和"查"，配置都在 data/ 里）：
//   第一队  封面 → 目录 → 目录里列出的各项        ← data/structure.js
//   下一队  目录里标了 children 的页面，下面再挂一队  ← children 指名数据源
//   再往下  每册下面挂这一册的文章                ← data/volumes.js + data/article/
//
// 加一种新层级（比如「相册 → 图集 → 图」）：
//   1. data/structure.js 里给那一项写 children: 'albums'
//   2. 下面 sources 里加一行 albums: () => ...
//   neighboursOf 一个字都不用改。

import { contents } from '../../data/structure.js'
import { volumes } from '../../data/volumes.js'
import { toTime } from './date'

// 只要 frontmatter，不渲染正文 —— 这里只需要篇名和顺序
const metas = import.meta.glob('../../data/article/*/*.md', {
  eager: true,
  query: '?meta',
  import: 'default'
})

// 按册分组、册内按日期倒序，得到每一册的篇目顺序
const byVolume = {}
for (const [path, meta] of Object.entries(metas)) {
  const matched = /\/([^/]+)\/([^/]+)\.md$/.exec(path)
  if (!matched || !meta) continue
  if (String(meta.draft) === 'true') continue

  const volume = matched[1]
  if (!byVolume[volume]) byVolume[volume] = []
  byVolume[volume].push({ slug: matched[2], time: toTime(meta.published) })
}

for (const list of Object.values(byVolume)) {
  list.sort((a, b) => b.time - a.time)
}

// 路径只在这里拼一次，下面两处共用
const volumePath = (dir) => `/shelf/${dir}`
const articlePath = (volume, slug) => `/article/${volume}/${slug}`

// 数据源登记：structure.js 里的 children 写哪个名字，就从这里取哪一队
const sources = {
  volumes: () => volumes.filter(v => !v.archiveOnly).map((volume) => volumePath(volume.dir))
}

export const teams = []

// 第一队：封面 → 目录 → 目录里列出的各项
teams.push({
  parent: '',
  items: ['/', '/contents', ...contents.map((item) => item.path)]
})

// 目录里标了 children 的页面，下面再挂一队
for (const item of contents) {
  const build = item.children ? sources[item.children] : null
  if (!build) continue

  const items = build()
  if (items.length) teams.push({ parent: item.path, items })
}

// 每册下面挂这一册的文章
for (const volume of volumes) {
  const items = (byVolume[volume.dir] || []).map((post) =>
    articlePath(volume.dir, post.slug)
  )
  if (items.length) teams.push({ parent: volume.archiveOnly ? '/archive' : volumePath(volume.dir), items })
}

// 找一页的前后邻居。队首的左边是这一队挂靠的那一页，队尾的右边是空。
export function neighboursOf (path) {
  try { path = decodeURI(path) } catch { return {prev:'',next:''} }
  for (const team of teams) {
    const index = team.items.indexOf(path)
    if (index < 0) continue

    return {
      prev: index > 0 ? team.items[index - 1] : team.parent,
      next: team.items[index + 1] || ''
    }
  }
  return { prev: '', next: '' }
}

// 一页直接挂在谁下面
export function parentOf (path) {
  for (const team of teams) {
    if (team.items.includes(path)) return team.parent
  }
  return ''
}

function isAncestor (maybeAncestor, node) {
  let current = parentOf(node)
  while (current) {
    if (current === maybeAncestor) return true
    current = parentOf(current)
  }
  return false
}

// 从 from 走到 to，是往前翻还是往回翻。
// 三种情况：走的是邻居、跨层跳（面包屑）、还是在主序列里横向跳。
export function moveOf (fromPath, toPath) {
  if (!fromPath || !toPath) return ''

  const near = neighboursOf(fromPath)
  if (toPath === near.next) return 'forward'
  if (toPath === near.prev) return 'back'

  if (isAncestor(toPath, fromPath)) return 'back'
  if (isAncestor(fromPath, toPath)) return 'forward'

  const main = teams[0].items
  const a = main.indexOf(fromPath)
  const b = main.indexOf(toPath)
  if (a >= 0 && b >= 0 && a !== b) return b > a ? 'forward' : 'back'

  return ''
}
