// data/photos 下每个包含图片的一级子目录对应一个相册，album.js 可选。
const images = import.meta.glob('../../data/photos/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', {
  eager: true, import: 'default'
})
const settings = import.meta.glob('../../data/photos/*/album.js', {
  eager: true, import: 'default'
})

export function collectAlbums() {
  const folders = new Map()
  for (const [path, src] of Object.entries(images)) {
    const dir = path.slice(0, path.lastIndexOf('/'))
    const name = path.slice(dir.length + 1)
    if (!folders.has(dir)) folders.set(dir, [])
    folders.get(dir).push({ name, src })
  }
  const albums = []
  for (const [dir, files] of folders) {
    const config = settings[dir + '/album.js'] || {}
    const title = config.title || dir.split('/').pop()
    files.sort((a,b) => a.name.localeCompare(b.name, 'zh-CN', {numeric:true}))
    const cover = files.find(f => f.name === config.cover) || files.find(f => /^cover\./i.test(f.name)) || files[0]
    const items = [cover, ...files.filter(f => f !== cover)].map(({src}, i) => ({
      src, title: title + ' · ' + String(i+1).padStart(2,'0')
    }))
    albums.push({ ...config, id:dir, title, items })
  }
  albums.sort((a,b) => String(b.date || '').localeCompare(String(a.date || '')))
  return albums
}
