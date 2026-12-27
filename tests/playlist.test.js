import test from 'node:test'
import assert from 'node:assert/strict'
import { buildSnapshot } from '../scripts/playlist.mjs'

const song = (id, fee) => ({ id, fee, name: String(id), dt: 120000, ar: [{ name: 'Artist' }] })

test('部署机不可播时仍同步新增和排序，移除旧曲目，排除会员和付费曲目', () => {
  const songs = [song(1, 0), song(2, 1), song(3, 8), song(4, 4), song(5, 0)]
  const privileges = songs.map(({ id }) => ({ id, pl: 0, st: -200 }))
  const result = buildSnapshot([3, 4, 2, 1], [{ songs, privileges }])
  assert.deepEqual(result.map(s => s.id), [3, 1])
})

test('未知收费分类、详情残缺或空结果不会覆盖快照', () => {
  assert.throws(() => buildSnapshot([1, 2], [{ songs: [song(1, 0), song(2)] }]))
  assert.throws(() => buildSnapshot([1], [{ songs: [song(1, 1)] }]))
})
