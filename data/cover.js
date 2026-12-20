// 图片及音频都从 public/ 开始填写，也可以使用完整 https 地址。
// 直接用同名文件替换，无需改配置。左右插画建议使用透明底 PNG 或 WebP。
export const cover = {
  // poster 为平面版，改成 journal 可恢复原来的手帐扉页
  layout: 'poster',
  posterImage: '', // 可选，例如 'cover/my-picture.jpg'，留空只使用版式和色块
  background: 'cover/room.webp',
  position: 'center center',
  mobilePosition: '12% center',
  shade: 0.08,          // 背景压暗程度 0～1
  paper: 'cover/paper.webp',
  opacity: 0.95,        // 纸张不透明度 0～1
  photo: 'cover/station.webp',
  photoPosition: 'center',
  leftArt: 'cover/flower.webp',
  rightArt: 'cover/train.webp',
  quote: '夜が明けるまで、もう少しだけ。'
}

// 本地曲目追加在网易云歌单末尾，清空仅移除本地曲目
export const playlist = [
  { title: '窗边的雨', artist: '夜曲 01', src: 'music/rain.mp3', image: 'cover/station.webp' },
  { title: '末班电车', artist: '夜曲 02', src: 'music/platform.mp3', image: 'cover/room.webp' }
]

export function asset(path) {
  if (!path || /^(https?:|\/)/.test(path)) return path
  return import.meta.env.BASE_URL + path
}
