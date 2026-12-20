// 模块只在加载站点时执行一次，站内导航不会重新抽取。
const files = import.meta.glob('../../data/quotes/**/*.txt', {
  eager: true, query: '?raw', import: 'default'
})
const quotes = [...new Set(Object.values(files).flatMap(text =>
  text.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
))]

const key = 'journal.lastQuote'
let last
try { last = localStorage.getItem(key) } catch {}
const pool = quotes.length > 1 ? quotes.filter(q => q !== last) : quotes
const selected = pool[Math.floor(Math.random() * pool.length)]
export const quote = selected?.replaceAll('\\n', '\n')
if (selected) {
  try { localStorage.setItem(key, selected) } catch {}
}

export function typeset(text) {
  const lines = text.split('\n').map(s => s.trim()).filter(Boolean)
  const chars = Array.from(text)
  if (lines.length === 1 && chars.length > 9) {
    // 优先在靠近中间的标点后断行，避免让句号等标点落在行首。
    const middle = Math.ceil(chars.length / 2)
    const breaks = chars.flatMap((c,i) => /[、，。！？；：,\s]/.test(c) ? [i+1] : [])
    let cut = breaks.filter(i => Math.abs(i-middle) <= chars.length * .25)
      .sort((a,b) => Math.abs(a-middle)-Math.abs(b-middle))[0] ?? middle
    while (cut < chars.length && /[、，。！？；：,!?」』]/.test(chars[cut])) cut++
    lines.splice(0,1,chars.slice(0,cut).join('').trim(), chars.slice(cut).join('').trim())
  }
  const width = Math.max(...lines.map((s,i) => Array.from(s).length + (i ? .82 : 0)))
  return { lines, size: Math.min(6.85, 55 / width, 16 / lines.length) + 'cqw' }
}
