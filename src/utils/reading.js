import { getVolume } from '../../data/volumes'

function key({ volume, slug }) {
  return 'journal.position.v1:' + JSON.stringify([volume, slug])
}

export function readPosition(params) {
  try {
    const current = key(params)
    let raw = localStorage.getItem(current)
    const previous = getVolume(params.volume)?.previousDir
    if (previous && !raw) {
      const oldKey = key({ ...params, volume: previous })
      raw = localStorage.getItem(oldKey)
      if (raw) {
        localStorage.setItem(current, raw)
        localStorage.removeItem(oldKey)
      }
    }
    const entry = JSON.parse(raw)
    if (entry?.ratio > 0 && entry.ratio < 1 && Array.isArray(entry.open)) return entry
  } catch {}
  return { ratio: 0, open: [] }
}

export function savePosition(params, ratio, open) {
  try {
    if (ratio <= 0 || ratio >= 1) localStorage.removeItem(key(params))
    else localStorage.setItem(key(params), JSON.stringify({ ratio, open }))
  } catch {}
}
