import { ref, watch } from 'vue'

const key = 'journal.background.transparent'
let initial = true
try {
  const saved = localStorage.getItem(key)
  // 首次升级时继承阅读页的透明偏好。
  initial = saved === null
    ? JSON.parse(localStorage.getItem('journal.reader.v1'))?.transparent !== false
    : saved === 'true'
} catch {}

export const transparent = ref(initial)
watch(transparent, value => {
  try { localStorage.setItem(key, String(value)) } catch {}
})
