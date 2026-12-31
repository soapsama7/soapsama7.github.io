import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { dailyFeed } from '../plugins/dailyFeed.js'

test('日常 v1 仅包含直属记录，按时间倒序，保留原始文件标识和图片顺序', t => {
  const root = mkdtempSync(join(tmpdir(), 'blog-feed-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  const add = (name, text) => writeFileSync(join(root,name), text)
  mkdirSync(join(root,'nested'))
  add('nested/2026-12-31_1200.md','不可见')
  add('2026-12-31_2000.md','   ')
  add('other.txt','忽略')
  assert.deepEqual(dailyFeed(root), {version:1, items:[]})
  add('2026-12-31_2159.md','**晚安**\n[回家](https://example.org)')
  add('2026-12-31_215902.md','![一](https://example.org/a.png)\n![二](https://example.org/b.png)')
  assert.deepEqual(dailyFeed(root), {version:1, items:[
    {id:'2026-12-31_215902', published:'2026-12-31T21:59:02+08:00', content:'',
      images:['https://example.org/a.png','https://example.org/b.png']},
    {id:'2026-12-31_2159', published:'2026-12-31T21:59:00+08:00', content:'晚安\n回家', images:[]}
  ]})
  add('2026-12-31_215902.md','看到 **月亮**\n![月亮](https://example.org/c.jpg)\n了')
  assert.equal(dailyFeed(root).items[0].content, '看到 月亮\n了')
})
