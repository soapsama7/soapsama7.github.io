// 文章数据层：只做"收集 / 排序 / 查找"，不碰界面
//
// data/article/<册>/<slug>.md 在构建期被翻译成 { data, html }（见 vite.config.js），
// 所以这里拿到的是成型对象，浏览器里没有 Markdown 解析器。
//
// 一篇文章的主册 = 它所在的文件夹。想让它同时出现在别的册，在 frontmatter 写：
//   volumes: [CTF 手記]
// 物理上仍然只有一份文件。

import { toTime } from './date'
import { isArchived } from '../../data/volumes'

export { formatDate } from './date'

const modules = import.meta.glob('../../data/article/*/*.md', {
  eager: true,
  import: 'default'
})

function toList (value) {
  if (Array.isArray(value)) return value
  return value ? [value] : []
}

export const posts = Object.entries(modules)
  .map(([path, post]) => {
    // "../../data/article/old/xxx.md" → ["old", "xxx"]
    const matched = /\/([^/]+)\/([^/]+)\.md$/.exec(path)
    if (!matched || !post) return null

    const data = post.data
    return {
      volume: matched[1], // 主册
      archived: isArchived(matched[1]),
      pinned: String(data.pinned) === 'true',
      slug: matched[2], // 地址里的那一段
      title: data.title || '（無題）',
      date: data.published || '',
      time: toTime(data.published),
      summary: data.description || '',
      cover: typeof data.cover === 'string' ? data.cover.trim() : '',
      tags: toList(data.tags),
      also: toList(data.volumes), // 除主册外还收在哪几册
      draft: String(data.draft) === 'true',
      html: post.html
    }
  })
  .filter(Boolean)
  .filter((post) => !post.draft)
  .sort((a, b) => b.time - a.time) // 新的在前

// 归档保留原时间线。公开文集先排除归档，再处理分类、置顶和搜索。
export const published = posts.filter(p => !p.archived)
  .sort((a,b) => Number(b.pinned) - Number(a.pinned))

export function matchesText(post, query) {
  const term = query.trim().toLowerCase()
  if (!term) return true
  return [post.title, post.summary, post.date, post.volume, ...post.tags,
    post.html.replace(/<[^>]+>/g, ' ')].join(' ').toLowerCase().includes(term)
}

// 按主册 + slug 找一篇。地址里带着册名，所以不会有歧义
export function getPost (volume, slug) {
  return posts.find((post) => post.volume === volume && post.slug === slug)
}

// 某一册里的全部文章（主册是它，或它被列进了 volumes）
export function postsOf (volume) {
  if (isArchived(volume)) return posts.filter(p => p.volume === volume)
  return published.filter(post => post.volume === volume || post.also.includes(volume))
}

export function countOf (volume) {
  return postsOf(volume).length
}

// 这册覆盖的年份，用来在书脊下面写「2025 — 2026」
export function yearsOf (volume) {
  const years = postsOf(volume)
    .map((post) => (post.time ? new Date(post.time).getFullYear() : 0))
    .filter(Boolean)
  if (!years.length) return ''
  const from = Math.min(...years)
  const to = Math.max(...years)
  return from === to ? `${from}` : `${from} — ${to}`
}

// 同一册里的下一篇（更旧的一篇）；末篇返回 null
export function getNextInVolume (volume, slug) {
  const list = postsOf(volume)
  const index = list.findIndex((post) => post.slug === slug)
  return index >= 0 ? list[index + 1] || null : null
}

// 同一册里的上一篇（更新的一篇）；第一篇返回 null
export function getPrevInVolume (volume, slug) {
  const list = postsOf(volume)
  const index = list.findIndex((post) => post.slug === slug)
  return index > 0 ? list[index - 1] : null
}

export function firstOf (volume) {
  return postsOf(volume)[0] || null
}
