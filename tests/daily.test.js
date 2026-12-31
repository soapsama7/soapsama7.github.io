import test from 'node:test'
import assert from 'node:assert/strict'
import { renderDaily } from '../plugins/dailyMarkdown.js'

test('日常保留换行、强调和代码，按出现顺序提取配图', () => {
  const note = renderDaily('2027-01-01_0915.md', [
    '![天空](https://example.org/a(1).jpg)', '**早上**', '下一行',
    '![花](https://example.org/b.webp)', '', '`![示例](demo.jpg)`'
  ].join('\n'))
  assert.equal(note.stamp,'2027-01-01T09:15:00')
  assert.deepEqual(note.images, [
    {src:'https://example.org/a(1).jpg', title:'天空'},
    {src:'https://example.org/b.webp', title:'花'}
  ])
  assert.match(note.html, /<strong>早上<\/strong><br>\s*下一行<\/p>/)
  assert.ok(note.html.includes('<code>![示例](demo.jpg)</code>'))
  assert.doesNotMatch(note.html, /<img|<p><br>/)
})

test('日常支持秒、纯文字和纯图片，跳过空文件并提示无效日期', () => {
  const name = '2028-02-29_230105.md'
  const text = renderDaily(name, '<script>test</script>')
  assert.equal(text.stamp, '2028-02-29T23:01:05')
  assert.doesNotMatch(text.html, /<script>/)
  assert.equal(text.images.length, 0)
  assert.equal(renderDaily(name, '![](https://example.org/a.jpg)').html, '')
  assert.equal(renderDaily(name,' '), null)
  assert.throws(() => renderDaily('2027-02-29_1200.md','x'), /文件名无效/)
})
