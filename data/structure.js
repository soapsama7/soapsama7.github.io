import { friends } from './friends.js'

// 按数组顺序展示首页分区。新增 Markdown 分区可使用 type: 'markdown' 和 file 字段。
export const contents = [
  { title: '文章', path: '/shelf', type: 'shelf' },
  { title: '日常', path: '/daily', type: 'daily' },
  { title: '相册', path: '/gallery', type: 'gallery' },
  { title: '友链', path: '/friends', type: 'links', desc: '偶然路过的站点', items: friends.filter(friend => !friend.hidden) }
]
