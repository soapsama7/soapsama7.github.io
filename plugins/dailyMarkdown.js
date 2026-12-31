import MarkdownIt from 'markdown-it'

const daily = new MarkdownIt({ html:false, breaks:true, linkify:true })
daily.renderer.rules.image = (tokens, index, options, env, renderer) => {
  const image = tokens[index]
  env.images.push({
    src: image.attrGet('src'),
    title: renderer.renderInlineAsText(image.children, options, env)
  })
  return ''
}

function plainText(tokens) {
  return tokens.map(token => {
    if (token.type === 'inline') {
      return token.children.map(part => {
        if (part.type === 'image') return ''
        if (part.type === 'softbreak' || part.type === 'hardbreak') return '\n'
        return part.content
      }).join('').replace(/\n{2,}/g, '\n').trim()
    }
    if (token.type === 'fence' || token.type === 'code_block') return token.content.trimEnd()
    return ''
  }).filter(Boolean).join('\n\n')
}

export function renderDaily(filename, source, forFeed = false) {
  const parts = /^(\d{4}-\d\d-\d\d)_(\d\d)(\d\d)(\d\d)?\.md$/.exec(filename)
  const stamp = parts && `${parts[1]}T${parts[2]}:${parts[3]}:${parts[4] || '00'}`
  const date = new Date(stamp + 'Z')
  if (!stamp || !Number.isFinite(+date) || !date.toISOString().startsWith(stamp)) {
    throw new Error(`日常文件名无效：${filename}，请使用 YYYY-MM-DD_HHmm.md 或 YYYY-MM-DD_HHmmss.md`)
  }
  if (!source.trim()) return null
  const images = []
  // 图片移到正文下方后，去掉原位置留下的空行。
  const env = {images}
  const tokens = daily.parse(source, env)
  const html = daily.renderer.render(tokens, daily.options, env)
    .replace(/<p>(?:\s*<br>\s*)+/g, '<p>')
    .replace(/(?:<br>\s*)+<\/p>/g, '</p>')
    .replace(/(?:<br>\s*){2,}/g, '<br>')
    .replace(/<p>\s*<\/p>/g, '')
    .trim()
  const id = filename.slice(0, -3)
  if (forFeed) return {
    id, published: stamp + '+08:00', content: plainText(tokens),
    images: images.map(image => image.src)
  }
  return {id, stamp, html, images}
}
