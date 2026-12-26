import assert from 'node:assert/strict'
import test from 'node:test'
import config from '../vite.config.js'

test('草稿仅在开发服务器渲染，取消草稿后恢复必填项校验', () => {
  const plugin = config.plugins.find(p => p.name === 'blog-markdown')
  const context = { error({ message }) { throw new Error(message) } }
  const render = draft => plugin.transform.call(context,
    '---\ndraft: ' + draft + '\n---\n# preview-only',
    'data/article/present/test-draft.md'
  ).code

  assert.equal(render(true), 'export default null')
  plugin.configureServer({ watcher: { on() {} } })
  assert.match(render(true), /<h1[^>]*>preview-only/)
  assert.throws(() => render(false), /published[\s\S]*description/)
})
