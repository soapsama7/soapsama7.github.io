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

export function renderDaily(filename, source) {
  const parts = /^(\d{4}-\d\d-\d\d)_(\d\d)(\d\d)(\d\d)?\.md$/.exec(filename)
  const stamp = parts && `${parts[1]}T${parts[2]}:${parts[3]}:${parts[4] || '00'}`
  const date = new Date(stamp + 'Z')
  if (!stamp || !Number.isFinite(+date) || !date.toISOString().startsWith(stamp)) {
    throw new Error(`日常文件名无效：${filename}，请使用 YYYY-MM-DD_HHmm.md 或 YYYY-MM-DD_HHmmss.md`)
  }
  if (!source.trim()) return null
  const images = []
  // 图片移到正文下方后，去掉原位置留下的空行。
  const html = daily.render(source, {images})
    .replace(/<p>(?:\s*<br>\s*)+/g, '<p>')
    .replace(/(?:<br>\s*)+<\/p>/g, '</p>')
    .replace(/(?:<br>\s*){2,}/g, '<br>')
    .replace(/<p>\s*<\/p>/g, '')
    .trim()
  return {stamp, html, images}
}
