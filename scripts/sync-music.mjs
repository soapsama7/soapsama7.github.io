import { execFileSync } from 'node:child_process'
import { writeFileSync, renameSync } from 'node:fs'

import { buildSnapshot } from './playlist.mjs'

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

const batches = []
for (let i = 0; i < ids.length; i += 80) {
  const batch = ids.slice(i, i + 80)
  const params = JSON.stringify(batch.map(id => ({ id })))
  batches.push(get('v3/song/detail?c=' + encodeURIComponent(params)))
}
const songs = buildSnapshot(ids, batches)
writeFileSync(file + '.tmp', JSON.stringify({ id, songs }) + '\n')
renameSync(file + '.tmp', file)
console.log('已同步', songs.length, '/', ids.length, '首，过滤', ids.length - songs.length, '首')
