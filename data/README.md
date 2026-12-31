# 博客维护

以下路径均从仓库根目录开始。在 PowerShell 运行 `npm run dev` 预览，运行 `npm run build` 校验发布包。推送到 `main` 后由 GitHub Actions 部署。

## 常用位置

| 想修改的内容 | 编辑位置 |
| --- | --- |
| 博客名称 | `index.html` 中的 `<title>` |
| 浏览器图标 | `public/images/logos/sakura.svg` |
| 首页外链、全站背景配置和备用句 | `data/cover.js` |
| 随机句子 | `data/quotes.js` |
| 主题和默认配色 | `src/composables/themes.js` |
| 全站背景图 | `public/images/backgrounds/background.jpg` |
| 友链 | `data/friends.js`，按数组顺序展示，每页四站。添加 `hidden: true` 可暂时隐藏某个站点 |
| 交换友链说明 | `src/components/FriendLetter.vue` |

替换上面的 `background.jpg` 即可更换全站背景。换文件名或使用图床时，修改 `data/cover.js` 中的 `background`（相对 `public/` 的路径或完整 HTTPS 网址）。`position` 控制裁切位置。首页色样旁的圆形按钮和阅读页工具栏共用透明开关，浏览器会记住选择。

`backgroundOpacity` 控制普通页面的背景图浓淡，`readerOpacity` 单独控制阅读页。取值为 0 到 1，数值越大，图片越明显。

句子最多 24 字，最多两行，每行不超过 14 字。刷新时重新抽取，有多个可用句子时尽量不连续重复。

## 发日常

在 `data/daily/` 下直接新建 UTF-8 Markdown 文件，每条一个文件，无需标题和元数据。文件名用 `YYYY-MM-DD_HHmm.md`，同一分钟发多条可精确到秒，例如 `2027-01-01_184205.md`。按文件名时间倒序展示，每页三条。

```markdown
今天的晚霞很漂亮。

![晚霞](https://example.org/sunset.jpg)
```

图片可选，换成自己的公开图床直链。图片按原文顺序集中显示在文字下方，点击可放大。直接编辑或删除对应的 md 文件即可修改或删除日常。删除日常不会删除图床原图。

`data/daily/` 没有草稿开关。推送前检查文字和照片是否适合公开。手机发布后，在电脑开始编辑前先运行 `git pull --ff-only` 同步。

## 写文章

把 Markdown 文件放在 `data/article/present/`。元数据从文件第一行开始，示例见 `data/article/present/rain-window.md`。

```markdown
---
title: 文章标题
published: 2026-12-23
description: 一句话介绍这篇文章
tags: [随笔, 读书]
pinned: false
draft: false
---

正文
```

标题、日期、摘要必填。标题最多 40 字，摘要最多 80 字。日期可附时间，例如 `2026-12-23 12:00:00`。标签请写成单行数组。分册由文件夹决定，不使用 `category`。不同分册中的已发布文章不能重名。

`draft: true` 跳过元数据校验。运行 `npm run dev` 时，文章、归档和阅读页会标注「草稿」。能访问开发服务器的人都能预览。生产构建会排除草稿，但提交到公开仓库后源文件仍然公开。私人草稿请保存在仓库外。

文章分区只展示公开分册，支持置顶。归档按日期列出全部非草稿文章，可以筛选年份。`data/article/old/` 的旧稿只在归档展示，仍可通过链接阅读。

在 `data/article/` 建一级子目录即可新增分册。未注册的分册也默认严格校验。用 `volumes: [notes]` 将文章同时收录在其他已注册的分册中。

导入旧稿时，可在 `data/volumes.js` 的 `volumes` 数组中添加一项，`dir` 与文件夹名一致。例如：

```js
{ dir: 'legacy-notes', title: '旧笔记', legacy: true, archiveOnly: true },
```

`legacy: true` 让整个分册的元数据只校验标题，不能在单篇 Markdown 中设置。`archiveOnly: true` 控制文章只在归档中列出。两项互相独立。

## 新增相册

在 `data/photos/` 下建一个子目录，直接放入 JPG、JPEG、PNG、WebP 或 AVIF 图片。每个有图片的目录显示为一册，每页四册，册内每页五张。推送到 GitHub 的照片会公开，请提前检查照片内容和定位信息。

可在相册目录内添加 `album.js`。不配置时使用文件夹名称，优先使用名为 cover 的图片，否则使用按文件名排序的第一张。

```js
export default {
  title: '旅行',
  description: '沿途见闻',
  cover: 'cover.jpg',
  date: '2026-12',
  location: '海边'
}
```

## 调整首页分区

`data/structure.js` 的 `contents` 数组决定首页分区顺序。归档位于文章分区内。如需新增 Markdown 分区，先写好 `data/pages/notes.md`，再在数组中加入下面一项。

```js
{ title: '随记', path: '/notes', type: 'markdown', file: 'notes.md', desc: '零碎的想法' },
```

路径需唯一，使用一级英文路径。访问 `/#/notes` 会定位到首页的对应分区。

## 音乐

点击黑胶或「正在听」展开歌单。默认不自动播放。浏览器会记住曲目、进度、音量和模式。连续四次失败时停止重试。未选歌时显示黑胶，选歌后暂停也保留封面。

在项目根目录运行 `node scripts/sync-music.mjs` 更新 public/music/playlist.json，需 Node 和 curl。脚本匿名获取公开歌单 928530170 的曲目信息，不下载音频。歌曲、封面和播放可用性取决于网易云。更换歌单时同步更新脚本、Player.vue 的跳转链接和 deploy.yml 缓存键。

部署流程推送到 GitHub 默认分支并启用 Actions 后，每六小时尝试同步并部署。失败时沿用 Actions 缓存或仓库快照。定时更新不会回写仓库，已打开的页面需刷新。

同步时按曲目收费分类过滤会员和付费歌曲，保留免费及仅下载收费的歌曲。部署机的播放权限不代表读者所在地区的权限，实际不可播放时由播放器跳过。

本机执行 npm run dev 预览修改。npm run preview 展示上一次 npm run build 的成品。
