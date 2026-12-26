import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import hljs from 'highlight.js/lib/common'
import MarkdownIt from 'markdown-it'
import { katex } from '@mdit/plugin-katex'
import { alert } from '@mdit/plugin-alert'
import { volumes } from './data/volumes.js'

// 正文里的 HTML 一律当普通文字处理（html: false），链接自动识别
const md = new MarkdownIt({
  html: false, linkify: true,
  highlight(code, lang) {
    return lang && hljs.getLanguage(lang)
      ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
      : ''
  }
})

md.use(katex, { trust:false, throwOnError:false })
md.use(alert)

const ARTICLE_ROOT = fileURLToPath(new URL('./data/article', import.meta.url))
const VOLUME_NAMES = volumes.map((volume) => volume.dir)

// 拆开文件开头的 --- 元数据块，剩下的才是正文
function parseFrontmatter (raw) {
  const matched = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!matched) return { data: {}, body: raw }

  const data = {}
  for (const line of matched[1].split(/\r?\n/)) {
    const at = line.indexOf(':')
    if (at < 0) continue
    const key = line.slice(0, at).trim()
    let value = line.slice(at + 1).trim()

    if (value.startsWith('[') && value.endsWith(']')) {
      // tags: [随笔, 读书] → 数组
      value = value.slice(1, -1).split(',').map((s) => s.trim()).filter(Boolean)
    } else if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1)
    }
    data[key] = value
  }
  return { data, body: raw.slice(matched[0].length) }
}

function validPublished(value) {
  if (typeof value !== 'string') return false
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?$/.exec(value)
  if (!match) return false
  const [year, month, day, hour, minute, second] = match.slice(1).map(part => Number(part ?? 0))
  if (!year || month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return false
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day >= 1 && day <= days[month - 1]
}

// 返回这一篇的问题清单。空数组 = 合规。
function validate (data, volume) {
  const book = volumes.find((item) => item.dir === volume)
  const errors = []

  // 所有册都至少要有个标题，否则书架上和列表里都是空的
  if (!data.title) errors.push('缺少必填字段：title')

  // 未注册的目录也严格校验，只有明确标为旧稿的分册例外。
  if (book?.legacy === true) return errors

  if (!data.published) {
    errors.push('缺少必填字段：published')
  } else if (!validPublished(data.published)) {
    errors.push(`published 日期或时间无效："${data.published}"，请检查当月天数和 24 小时制时间，例如 2026-11-03 或 2026-11-03 12:00:00`)
  }

  if (!data.description) {
    errors.push('缺少必填字段：description')
  } else if ([...String(data.description)].length > 80) {
    errors.push(`description 超过 80 字（当前 ${[...String(data.description)].length} 字），列表里会挤成三行`)
  }

  if ([...String(data.title)].length > 40) {
    errors.push(`title 超过 40 字（当前 ${[...String(data.title)].length} 字）`)
  }

  if ('tags' in data && !Array.isArray(data.tags)) {
    errors.push('tags 要写成数组：[CTF, 逆向]，不能写 CTF, 逆向')
  }

  if ('draft' in data && !['true', 'false'].includes(String(data.draft))) {
    errors.push('draft 只接受 true 或 false')
  }

  if ('volumes' in data) {
    if (!Array.isArray(data.volumes)) {
      errors.push('volumes 要写成数组：[CTF 手記]')
    } else {
      for (const name of data.volumes) {
        if (!VOLUME_NAMES.includes(name)) {
          errors.push(`volumes 里的「${name}」不是已有的册，可选：${VOLUME_NAMES.join(' / ')}`)
        } else if (name === volume) {
          errors.push(`volumes 里的「${name}」就是它所在的主册，不用再写一遍`)
        }
      }
    }
  }

  // 这两个字段在旧格式里有，新文章不许再用
  if ('category' in data) {
    errors.push('category 已废弃：分册由文件夹决定；想让文章同时出现在别的册，写 volumes: [册名]')
  }
  if ('pinned' in data && !['true','false'].includes(String(data.pinned))) {
    errors.push('pinned 只接受 true 或 false')
  }

  return errors
}

// 构建期把 .md 翻译成 { data, html }，顺便当守门员。
// 解析器只在打包时跑，产物里只有 HTML 字符串，浏览器不下这个包。
function blogMarkdown () {
  const seenSlugs = new Map()
  let previewDrafts = false

  return {
    name: 'blog-markdown',
    enforce: 'pre',

    buildStart () {
      seenSlugs.clear()
      if (!fs.existsSync(ARTICLE_ROOT)) return
      for (const name of fs.readdirSync(ARTICLE_ROOT)) {
        if (name.endsWith('.md')) {
          this.error(
            `data/article/${name} 没有放进册文件夹。\n` +
              `文章必须放在 data/article/<册名>/ 下面，现有册：${VOLUME_NAMES.join(' / ')}`
          )
        }
      }
    },

    configureServer (server) {
      previewDrafts = true
      // dev 期间往 data/article/ 根上丢文件，也要立刻提醒
      server.watcher.on('add', (file) => {
        if (file.endsWith('.md') && path.dirname(path.resolve(file)) === ARTICLE_ROOT) {
          server.config.logger.error(
            `[blog] data/article/${path.basename(file)} 没有放进册文件夹，构建时会失败。`
          )
        }
      })
    },

    transform (code, id) {
      const [cleanId] = id.split('?')
      if (!cleanId.endsWith('.md')) return

      const matched = /[\\/]article[\\/]([^\\/]+)[\\/]([^\\/]+)\.md$/.exec(cleanId)
      const { data, body } = parseFrontmatter(code)
      const draft = String(data.draft) === 'true'
      if (draft && !previewDrafts) return { code: 'export default null', map: null }

      if (matched && !draft) {
        const [, volume, slug] = matched
        const errors = validate(data, volume)

        // 同一个文件名不能出现在两个册里，否则地址打架
        const previous = seenSlugs.get(slug)
        // 开发时移动目录后，旧路径可能仍在缓存中。
        if (previous && previous !== cleanId && fs.existsSync(previous)) {
          errors.push(
            `slug「${slug}」和 ${path.basename(previous)} 重复了，两篇不能同名`
          )
        } else {
          seenSlugs.set(slug, cleanId)
        }

        if (errors.length) {
          this.error({
            id: cleanId,
            message:
              `${volume}／${slug}.md 的 frontmatter 不合规：\n` +
              errors.map((error) => `  ✗ ${error}`).join('\n')
          })
        }
      }

      return {
        code: `export default ${JSON.stringify({ data, html: md.render(body) })}`,
        map: null
      }
    }
  }
}

export default defineConfig({
  plugins: [blogMarkdown(), vue(), {
    name: 'pages-404',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // Pages 会在任意深度的错误路径返回此文件。先回到站点根路径，供哈希路由和相对资源使用。
      const source = String(bundle['index.html'].source).replace('<head>',
        '<head>\n    <base href="/">\n    <script>history.replaceState(null, "", "/#/404")</script>')
      this.emitFile({ type: 'asset', fileName: '404.html', source })
    }
  }],
  // 相对路径，保证之后部署到 GitHub Pages 的子路径下也能正常加载资源
  base: './',
  server: {
    port: 5173
  }
})
