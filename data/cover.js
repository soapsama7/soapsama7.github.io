// 图片路径相对 public/，也可以使用完整的 https 地址。
export const cover = {
  background: 'images/backgrounds/background.jpg',
  position: 'center center', // 全站背景位置
  backgroundOpacity: 0.18, // 0 到 1，越大图片越明显
  readerOpacity: 0.14, // 阅读页单独调淡，方便阅读
  marginNote: '日々の余白', // 首页左侧竖排
  arcCaption: { // 封面随主题切换的小字
    sakura: '花びらと春風',
    matcha: '木漏れ日の中',
    sky: '雲の向こうへ'
  },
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
