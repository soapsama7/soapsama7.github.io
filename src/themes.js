import { ref } from 'vue'

// 色样、纸色、文字、辅助文字、强调文字、行星、月亮、左上角、右下角
const colors = ['swatch','paper','type','accent','highlight','planet','moon','corner','edge']
// 注册为可插值的颜色，渐变、SVG 和文字共享同一条过渡时间线。
if (window.CSS?.registerProperty) {
  for (const color of colors.slice(1)) {
    try {
      CSS.registerProperty({
        name: '--poster-' + color, syntax: '<color>', inherits: true, initialValue: 'transparent'
      })
    } catch (error) {
      // 开发时热更新可能已注册同名属性。
      if (error.name !== 'InvalidModificationError') throw error
    }
  }
}
export const themes = [
  ['night', '深夜', '#556e9e','#233858','#fff2cc','#86cec4','#ff9997','#cf636a','#edcb7d','#c45c66','#bdca6b'],
  ['sunset', '黄昏', '#f99556','#512d46','#fff0ce','#ffc183','#ffaaa0','#fa835c','#ffbc70','#bd514d','#ea8d56'],
  ['sky', '晴空', '#75c8f1','#cbeafb','#183d62','#175e79','#9b3d26','#ed7452','#ffcc47','#7dbfe2','#fff6de'],
  ['matcha', '抹茶', '#91b270','#dbe3c3','#294737','#356148','#8b3c27','#bb5a41','#e2ae4f','#95b480','#bc694d'],
  ['sakura', '樱花', '#ed9fba','#f8dce1','#612b47','#804265','#9f264d','#d45978','#fff4cc','#dc8c9e','#a68ba8']
].map(([id, name, ...palette]) => ({
  id, name, swatch:palette[0],
  style:Object.fromEntries(colors.map((key, i) => ['--poster-'+key,palette[i]]))
}))

const storageKey = 'journal.poster.theme'
let initial
try { initial = localStorage.getItem(storageKey) } catch {}
const defaultTheme = themes.find(t => t.id === 'matcha')
export const theme = ref(themes.find(t => t.id === initial) || defaultTheme)
export function chooseTheme(item) {
  if (theme.value.id === item.id) return
  theme.value = item
  try { localStorage.setItem(storageKey, item.id) } catch {}
}
