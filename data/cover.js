// 图片路径相对 public/，也可以使用完整的 https 地址。
export const cover = {
  posterImage: '', // 可选，例如 'images/cover/my-picture.jpg'，留空只使用版式和色块
  readerBackground: 'images/reader/background.jpg',
  position: 'center center', // 阅读页背景位置
  quote: '夜が明けるまで、もう少しだけ。'
}

export const socials = [
  { label: 'GitHub', icon: 'github', url: 'https://github.com/soapsama7' },
  { label: '哔哩哔哩', icon: 'bilibili', url: 'https://space.bilibili.com/173561793' },
  { label: '网易云音乐', icon: 'music', url: 'https://music.163.com/#/user/home?id=598501746' }
]

export function asset(path) {
  if (!path || /^(https?:|\/)/.test(path)) return path
  return import.meta.env.BASE_URL + path
}
