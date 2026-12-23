// 书架上的每一册。
//
// dir      必须与 data/article/ 下的文件夹同名。一篇文章的主册 = 它所在的文件夹。
// title    书脊上写的册名，也是 /shelf/xxx 的地址段。
// cover    竖版封面，路径相对 public/
// desc     翻开这册时页眉下的导语
// legacy   true 表示这一册里的文章豁免 frontmatter 严格校验。
//          旧文章是建站前写的，字段不齐，不回头改它们。
//
// 数组顺序 = 书架上从左到右的顺序，也是「册与册之间左右翻」的顺序。
// 册和文章都不进主翻页序列（封面 → 目录 → 书架 → 关于），只能从书架点进去。

export const volumes = [
  {
    dir: 'present',
    previousDir: '本編',
    title: '本編',
    desc: '现在写的东西。读书、散步，以及代码里卡住过的地方。',
    cover: 'images/journal/sea.webp'
  },
  {
    dir: 'old',
    previousDir: '旧稿',
    title: '旧稿',
    desc: '建站之前写在别处的东西，原样收着。',
    cover: 'images/journal/night.webp',
    legacy: true,
    archiveOnly: true
  }
]

export function resolveDir(dir) {
  return volumes.find(item => item.previousDir && item.previousDir === dir)?.dir ?? dir
}

export function getVolume (dir) {
  return volumes.find((volume) => volume.dir === dir)
}

export function isArchived(dir) {
  return getVolume(dir)?.archiveOnly === true
}
