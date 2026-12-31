import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { blogMarkdown } from './plugins/blogMarkdown.js'
import { pages404 } from './plugins/pages404.js'
import { dailyApi } from './plugins/dailyFeed.js'

export default defineConfig({
  plugins: [blogMarkdown(), dailyApi(), vue(), pages404()],
  // 相对路径，保证之后部署到 GitHub Pages 的子路径下也能正常加载资源
  base: './',
  server: {
    port: 5173
  }
})
