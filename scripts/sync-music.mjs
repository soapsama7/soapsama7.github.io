import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, renameSync } from 'node:fs'

const id = 928530170
const file = 'public/music/playlist.json'
function get(path) {
  const raw = execFileSync('curl', ['-fsS', '--max-time', '20', '--retry', '2',
    'https://music.163.com/api/' + path], { encoding:'utf8', maxBuffer: 8 * 1024 ** 2 })
  const result = JSON.parse(raw)
  if (result.code !== 200) throw Error('网易云返回 ' + result.code)
  return result
}
const { playlist } = get('v6/playlist/detail?id=' + id + '&n=1000')
const ids = playlist.trackIds.map(item => item.id)
if (!ids.length || ids.length !== playlist.trackCount || !ids.every(Number.isSafeInteger))
  throw Error('歌单不完整，保留原文件')

const tracks = new Map()
for (let i = 0; i < ids.length; i += 80) {
  const batch = ids.slice(i, i + 80)
  const params = JSON.stringify(batch.map(id => ({ id })))
  const { songs, privileges } = get('v3/song/detail?c=' + encodeURIComponent(params))
  const rights = new Map(privileges.map(p => [p.id,p]))
  for (const song of songs) {
    const p = rights.get(song.id)
    if (!song.name || !song.dt || !p || !Number.isInteger(p.fee) || !Number.isFinite(p.pl)) continue
    // 使用匿名试听权限，保留可免费听、仅下载收费的歌曲。
    if (![0,8].includes(p.fee) || p.pl <= 0 || p.st < 0) {
      tracks.set(song.id, null)
      continue
    }
    tracks.set(song.id, {
      id: song.id, title: song.name, artist: song.ar.map(a => a.name).join(' / '),
      duration: Math.round(song.dt / 1000),
      image: song.al.picUrl?.replace(/^http:/, 'https:')
    })
  }
}
const songs = ids.map(key => tracks.get(key)).filter(Boolean)
if (!songs.length || tracks.size < ids.length * .95) throw Error('可用歌曲为空或缺失超过 5%，保留原文件')
// 同一歌单在不同网络下的匿名可播数可能相差很大。只比较仍在歌单中的旧曲目，
// 避免把用户主动移除歌曲误判成同步异常。
const previous = JSON.parse(readFileSync(file, 'utf8'))
const currentIds = new Set(ids)
const baseline = previous.id === id ? previous.songs.filter(s => currentIds.has(s.id)).length : 0
if (songs.length < baseline / 2) {
  console.warn('匿名可播数异常下降：', songs.length, '/', baseline, '，沿用上次成功的歌单')
  process.exit(0)
}
writeFileSync(file + '.tmp', JSON.stringify({ id, songs }) + '\n')
renameSync(file + '.tmp', file)
console.log('已同步', songs.length, '/', ids.length, '首，权限过滤', tracks.size - songs.length, '首')
