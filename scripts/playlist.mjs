// pl 和权限记录里的 st 与请求地区有关。只使用曲目本身的收费分类，
// 由读者浏览器处理实际播放失败。按歌单顺序重建，不合并已经移除的歌曲。
export function buildSnapshot(ids, batches) {
  const tracks = new Map()
  for (const { songs } of batches) {
    for (const song of songs) {
      if (!Number.isInteger(song.fee)) continue
      if (![0, 8].includes(song.fee) || song.st < 0) {
        tracks.set(song.id, null)
        continue
      }
      if (!song.name || !song.dt || !Array.isArray(song.ar)) continue
      tracks.set(song.id, {
        id: song.id, title: song.name, artist: song.ar.map(a => a.name).join(' / '),
        duration: Math.round(song.dt / 1000),
        image: song.al?.picUrl?.replace(/^http:/, 'https:')
      })
    }
  }
  const result = ids.map(id => tracks.get(id)).filter(Boolean)
  if (!result.length || ids.filter(id => tracks.has(id)).length < ids.length * .95)
    throw Error('可用歌曲为空或详情缺失超过 5%，保留原文件')
  return result
}
