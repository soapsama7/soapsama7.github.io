// 文集标题下方的题注，留空隐藏。归档不显示。
export const shelfNote = '僕たちは眠りのなかで、幸せな夢を見る'

// dir 对应 data/article 下的文件夹名。previousDir 用于兼容旧链接和阅读进度。
// legacy 放宽旧文章的元数据校验，archiveOnly 让旧稿只在归档中列出。
export const volumes = [
  {
    dir: 'present',
    previousDir: '本編',
    title: '本編',
  },
  {
    dir: 'old',
    previousDir: '旧稿',
    title: '旧稿',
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
