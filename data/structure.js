// 按数组顺序生成目录、书签、主翻页顺序。tab 是书签颜色，省略则只进入目录。
// 新栏目支持 markdown、gallery、links 三种通用模板，复杂页面可另写 Vue 路由。
export const contents = [
  { title: '文章', path: '/shelf', tab: '#cf8a78', desc: '笔记与随笔', children: 'volumes' },
  { title: '相册', path: '/gallery', tab: '#96acae', desc: '沿途的风景', type: 'gallery',
    items: [],
    examples: [
      { image: 'images/cover/station.webp', title: '暮色中的站台' },
      { image: 'images/journal/coast.webp', title: '海边道口' },
      { image: 'images/journal/cafe.webp', title: '雨巷书店' },
      { image: 'images/cover/room.webp', title: '雨夜书房' }
    ]
  },
  { title: '友链', path: '/friends', tab: '#dfb879', desc: '偶然路过的站点', type: 'links',
    items: [
      // 可选 color 为邮票底色，avatar 为 public 下的图片路径。
      { title: '臆病な魔女', url: 'https://cowardly-witch.netlify.app/', desc: '设计灵感 · yui540', color: '#574479' }
    ]
  },
  { title: '归档', path: '/archive', desc: '按年份、标签和关键词找文章' },
  { title: '关于', path: '/colophon', desc: '作者与站点信息' }
]

export function pageOf (path) {
  if (path === '/contents') return '01'
  const at = contents.findIndex(item => item.path === path)
  return at >= 0 ? String(at + 2).padStart(2, '0') : ''
}

export function neighbourOf (path) {
  const at = contents.findIndex(item => item.path === path)
  if (at < 0) return { prev: '', next: '' }
  return { prev: contents[at - 1]?.path || '/contents', next: contents[at + 1]?.path || '' }
}
