import { quotes } from '../../data/quotes/quotes.js'

// 模块只在加载站点时执行一次，站内导航不会重新抽取。
const lines = [...new Set(quotes.map(q => q.trim()).filter(Boolean))].filter(q => typeset(q))
const key = 'journal.lastQuote'
let last
try { last = localStorage.getItem(key)?.replaceAll('\\n', '\n') } catch {}
const pool = lines.length > 1 ? lines.filter(q => q !== last) : lines
export const quote = pool[Math.floor(Math.random() * pool.length)]
if (quote) {
  try { localStorage.setItem(key, quote) } catch {}
}

export function typeset(text) {
  const lines = text.trim().split(/\r?\n/).map(s => s.trim())
  const chars = Array.from(lines.join(''))
  function skip(reason) {
    if (import.meta.env?.DEV) console.warn('[首页句子] 已跳过，' + reason, text)
    return null
  }
  if (!chars.length) return skip('内容为空')
  if (chars.length > 24) return skip('总长度超过 24 字')
  if (lines.length > 2) return skip('超过 2 行')
  if (lines.length === 2 && lines.some(line => Array.from(line).length > 14))
    return skip('手动换行后单行超过 14 字')
  if (lines.length === 1 && chars.length > 9) {
    // 优先在靠近中间的标点后断行，避免让句号等标点落在行首。
    const middle = Math.ceil(chars.length / 2)
    const breaks = chars.map((_,i) => i).filter(i =>
      i <= 14 && chars.length-i <= 14 && Math.abs(i-middle) <= chars.length * .25)
      .sort((a,b) => Math.abs(a-middle)-Math.abs(b-middle))
    const safe = breaks.filter(i => !/[、，。！？；：,!?」』]/.test(chars[i]))
    const cut = safe.find(i => /[、，。！？；：,!?\s]/.test(chars[i-1])) ?? safe[0] ?? middle
    lines.splice(0,1,chars.slice(0,cut).join('').trim(), chars.slice(cut).join('').trim())
  }
  const width = Math.max(...lines.map((s,i) => Array.from(s).length + (i ? .82 : 0)))
  return { lines, size: Math.min(6.85, 55 / width, 16 / lines.length) + 'cqw' }
}
