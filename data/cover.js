// 图片及音频都从 public/ 开始填写，也可以使用完整 https 地址。
// 直接用同名文件替换，无需改配置。左右插画建议使用透明底 PNG 或 WebP。
export const cover = {
  // poster 为平面版，改成 journal 可恢复原来的手帐扉页
  layout: 'poster',
  posterImage: '', // 可选，例如 'images/cover/my-picture.jpg'，留空只使用版式和色块
  readerBackground: 'images/reader/background.webp',
  background: 'images/cover/room.webp',
  position: 'center center',
  mobilePosition: '12% center',
  shade: 0.08,          // 背景压暗程度 0～1
  paper: 'images/cover/paper.webp',
  opacity: 0.95,        // 纸张不透明度 0～1
  photo: 'images/cover/station.webp',
  photoPosition: 'center',
  leftArt: 'images/cover/flower.webp',
  rightArt: 'images/cover/train.webp',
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
