// 日期统一在这里处理。
//
// frontmatter 里的 published 有两种写法：2025-12-13 12:00:00 和 2026-1-25 22:24:26
// （月、日不一定补零）。直接比字符串会在 "1-25" 和 "1-3" 这种地方排错，所以先折成时间戳。

export function toTime (value) {
  const matched = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/.exec(
    String(value)
  )
  if (!matched) return 0
  return new Date(
    Number(matched[1]),
    Number(matched[2]) - 1,
    Number(matched[3]),
    Number(matched[4] || 0),
    Number(matched[5] || 0),
    Number(matched[6] || 0)
  ).getTime()
}

// "2025-12-13 12:00:00" → "2025.12.13"
export function formatDate (value) {
  const matched = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(value))
  if (!matched) return ''
  const [, year, month, day] = matched
  return `${year}.${month.padStart(2, '0')}.${day.padStart(2, '0')}`
}
