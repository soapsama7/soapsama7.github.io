import { asset } from '../data/cover'

const images = import.meta.glob(['../data/photos/*/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', '!../data/photos/maimai/**'], {
  eager: true, import: 'default'
})
const settings = import.meta.glob(['../data/photos/*/album.js', '!../data/photos/maimai/**'], {
  eager: true, import: 'default'
})
// @preview 在生产构建中指向空目录，私人照片和配置都只用于本地开发。
const preview = import.meta.glob('@preview/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', { eager:true, import:'default' })
const previewSettings = import.meta.glob('@preview/album.js', { eager:true, import:'default' })

export function collectAlbums(section) {
  const folders = new Map()
  for (const [path, src] of Object.entries({...images, ...preview})) {
    const dir = path.slice(0, path.lastIndexOf('/'))
    const name = path.slice(dir.length + 1)
    if (!folders.has(dir)) folders.set(dir, [])
    folders.get(dir).push({ name, src })
  }
  const albums = []
  for (const [dir, files] of folders) {
    const config = settings[dir + '/album.js'] || previewSettings[dir + '/album.js'] || {}
    const title = config.title || dir.split('/').pop()
    files.sort((a,b) => a.name.localeCompare(b.name, 'zh-CN', {numeric:true}))
    const cover = files.find(f => f.name === config.cover) || files.find(f => /^cover\./i.test(f.name)) || files[0]
    const items = [cover, ...files.filter(f => f !== cover)].map(({src}, i) => ({
      src, title: title + ' · ' + String(i+1).padStart(2,'0')
    }))
    albums.push({ ...config, id:dir, title, items })
  }
  albums.sort((a,b) => String(b.date || '').localeCompare(String(a.date || '')))
  const extra = section.items?.length ? section.items : section.examples
  if (extra?.length && (section.items?.length || !albums.length || (import.meta.env.DEV && albums.length === 1))) {
    albums.push({
      id:'illustrations', title:section.desc, example:!section.items?.length,
      items:extra.map(item => ({ ...item, src:item.src || asset(item.image) }))
    })
  }
  return albums
}
