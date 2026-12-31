const notes = import.meta.glob('../../data/daily/*/text.txt', {
  query: '?raw', import: 'default', eager: true
})
const photos = import.meta.glob('../../data/daily/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', {
  query: '?url', import: 'default', eager: true
})

const albums = new Map()
for (const path of Object.keys(photos).sort((a,b) => a.localeCompare(b,'en',{numeric:true}))) {
  const folder = path.split('/').at(-2)
  if (!albums.has(folder)) albums.set(folder, [])
  albums.get(folder).push({src:photos[path]})
}

export const entries = Object.keys(notes).sort().reverse().map(path => {
  const folder = path.split('/').at(-2)
  const parts = /^(\d{4}-\d\d-\d\d)_(\d\d)(\d\d)(\d\d)?$/.exec(folder)
  const stamp = parts && `${parts[1]}T${parts[2]}:${parts[3]}:${parts[4] || '00'}`
  const date = new Date(stamp + 'Z')
  if (!stamp || !Number.isFinite(+date) || !date.toISOString().startsWith(stamp)) {
    throw new Error(`日常目录日期无效：${folder}，请使用 YYYY-MM-DD_HHmm 或 YYYY-MM-DD_HHmmss`)
  }
  const text = notes[path].trim()
  if (!text) throw new Error(`日常 ${folder} 的 text.txt 为空`)
  return {stamp, text, images:albums.get(folder) || []}
})
