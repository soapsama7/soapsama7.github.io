import { execFileSync } from 'node:child_process'
import { writeFileSync, renameSync } from 'node:fs'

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
  const { songs } = get('song/detail/?ids=' + encodeURIComponent(JSON.stringify(batch)))
  for (const song of songs) {
    if (!song.name || !song.duration) continue
    tracks.set(song.id, {
      id: song.id, title: song.name, artist: song.artists.map(a => a.name).join(' / '),
      duration: Math.round(song.duration / 1000),
      image: song.album.picUrl?.replace(/^http:/, 'https:')
    })
  }
}
const songs = ids.map(key => tracks.get(key)).filter(Boolean)
if (songs.length < ids.length * .95) throw Error('缺失超过 5%，保留原文件')
writeFileSync(file + '.tmp', JSON.stringify({ id, songs }) + '\n')
renameSync(file + '.tmp', file)
console.log('已同步 ' + songs.length + ' / ' + ids.length + ' 首')
