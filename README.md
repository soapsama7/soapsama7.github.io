# この櫻ノ詩の下

使用 Vue 3、Vue Router 和 Vite 构建的静态博客，部署在 [GitHub Pages](https://soapsama7.github.io/)。

## 写作与发布

LifeOS 读取公开日常的方式见 [日常接口与对接约定](docs/lifeos-api.md)。

日常维护从 [data/README.md](data/README.md) 开始。新文章放在 `data/article/present/`，照片按相册放在 `data/photos/` 下的一级子目录。

将需要发布的文件提交并推送到 `main` 后，[部署工作流](.github/workflows/deploy.yml) 自动校验、构建并发布。只写文章时可以跳过本地构建。草稿不会出现在生产站点，但提交到公开仓库的源文件仍可被访问。

## 本地开发

使用 Node.js 22（与部署环境一致）和 npm。在项目根目录执行以下命令。

```sh
npm ci
npm run dev
```

默认地址为 http://localhost:5173/，实际端口以终端输出为准。开发服务会展示草稿。

| 命令 | 用途 |
| --- | --- |
| `node --test` | 运行自动化测试 |
| `npm run build` | 校验文章并生成 `dist/` |
| `npm run preview` | 预览最近一次构建的静态站点 |

## 从哪里开始读代码

[src/main.js](src/main.js) 挂载 [App.vue](src/App.vue)。应用外层管理播放器与背景，[路由](src/router/index.js) 决定当前页面。

- [HomeView.vue](src/views/HomeView.vue) 根据 [data/structure.js](data/structure.js) 组织封面和各分区。
- [blogMarkdown.js](plugins/blogMarkdown.js) 在开发及构建时解析 Markdown。[posts.js](src/utils/posts.js) 收集和排序文章，[ArticleView.vue](src/views/ArticleView.vue) 负责阅读体验。
- [albums.js](src/utils/albums.js) 从相册目录生成数据，[GalleryView.vue](src/views/GalleryView.vue) 负责展示。

| 目录 | 职责 |
| --- | --- |
| `data/` | 文章、相册、句子与站点内容配置 |
| `public/` | 原样发布的图片、图标与歌单快照 |
| `src/views/` | 路由页面和首页分区 |
| `src/components/` | 封面、播放器、灯箱等界面组件 |
| `src/router/` | 路由、旧链接兼容和阅读转场 |
| `src/composables/` | 共享的主题、背景状态与偏好存储 |
| `src/utils/` | 内容处理、阅读位置和浏览器标题管理 |
| `src/styles/` | 全局、分区和阅读页样式 |
| `plugins/` | Vite 使用的 Markdown 和 404 页面构建插件 |
| `scripts/` | 独立维护脚本，包括公开歌单同步 |
| `tests/` | Node.js 自动化测试 |

`dist/` 和 `node_modules/` 由工具生成，无需手动编辑或提交。
