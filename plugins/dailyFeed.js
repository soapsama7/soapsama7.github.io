import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderDaily } from './dailyMarkdown.js'

const directory = fileURLToPath(new URL('../data/daily/', import.meta.url))
const fileName = 'api/daily.json'

export function dailyFeed(root = directory) {
  const items = readdirSync(root, {withFileTypes:true})
    .filter(file => file.isFile() && !file.name.startsWith('.') && file.name.endsWith('.md'))
    .map(({name}) => renderDaily(name, readFileSync(join(root, name), 'utf8'), true))
    .filter(Boolean)
    .sort((a,b) => b.published.localeCompare(a.published) || a.id.localeCompare(b.id))
  return {version:1, items}
}

export function dailyApi() {
  return {
    name: 'daily-api',
    generateBundle() {
      this.emitFile({type:'asset', fileName, source:JSON.stringify(dailyFeed())})
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url.split('?')[0] !== '/' + fileName || !['GET','HEAD'].includes(req.method)) return next()
        const body = JSON.stringify(dailyFeed())
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.end(req.method === 'HEAD' ? undefined : body)
      })
    }
  }
}
