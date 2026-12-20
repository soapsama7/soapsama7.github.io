# data/ 说明

## 切换首页

在 data/cover.js 里，layout 设为 'poster' 使用平面海报，设为 'journal' 恢复手帐。posterImage 留空时不用图片，如有自己的图片，可以把文件放到 public/cover/，填写 'cover/example.jpg'。

## 主页句子

编辑 data/quotes/quotes.js 的 quotes 数组，每个元素是一句。在最后的方括号前加一行，例如 '今晚的月亮，\n替我说声晚安。', 保留英文引号和逗号。海报会自动分行，也可以用 \n 指定换行位置。空白和重复句自动忽略。

每次刷新随机选择，浏览器允许本地存储且有两句以上时避免连续重复。站内返回封面时保持本次选择。句库为空时使用 data/cover.js 的 quote。线上站点需要重新构建部署后才会更新，收藏的句子会随站点公开。

## 更换手帐封面

图片都在 `public/cover/`。同格式同名覆盖即可。换成其他文件名、JPG 或 PNG 时，在 `data/cover.js` 修改相应字段。路径从 public 里面开始，例如 `cover/夏天.jpg`。不写 public 前缀。

| 字段 | 默认文件 | 用途 |
| --- | --- | --- |
| background | room.webp | 全屏背景，推荐横图 |
| paper | paper.webp | 空白双页底图，宽高约 1.8 比 1 |
| photo | station.webp | 左页照片，自动裁剪，同时用作露出的票根照片 |
| leftArt | flower.webp | 左页小插画，建议透明底 |
| rightArt | train.webp | 右页整幅插画，建议透明底方图 |
| quote | 直接改引号内的文字 | 短句，可用 \\n 换行 |

左右插画填空字符串可单独关闭。position 和 mobilePosition 分别控制桌面和手机裁剪中心，例如 '30% center'。photoPosition 控制照片裁剪。shade 越高背景越暗，opacity 越低纸张越透。

## 首页分区和外链

封面上的五枚色样可以切换深夜、黄昏、晴空、抹茶和樱花。小屏竖排页面上色样在标题上方。配色表在 `src/themes.js`，浏览器会记住上次选择，阅读页保留独立的深浅色设置。

海报下方的图标在 `data/cover.js` 的 `socials` 中配置。按数组顺序展示，网址留空时隐藏。支持 github、bilibili、music，其他图标显示为外链箭头。

在 `data/structure.js` 的 `contents` 里调整带 `tab` 的栏目顺序，即可重排首页分区。新增相册、友链或 Markdown 栏目时配置独立路径和 tab 颜色即可加入首页。海报模式下，原栏目网址会定位到首页对应分区。滚轮每次翻一屏，较长的内容先在屏内滚动。

## 音乐

点击黑胶或「正在听」展开歌单。默认不自动播放。浏览器会记住曲目、进度、音量和模式。连续四次失败时停止重试。未选歌时显示黑胶，选歌后暂停也保留封面。

在项目根目录运行 `node scripts/sync-music.mjs` 更新 public/music/playlist.json，需 Node 和 curl。脚本匿名获取公开歌单 928530170 的曲目信息，不下载音频。歌曲、封面和播放可用性取决于网易云。更换歌单时同步更新脚本、Player.vue 的跳转链接和 deploy.yml 缓存键。

部署流程推送到 GitHub 默认分支并启用 Actions 后，每六小时尝试同步并部署。失败时沿用 Actions 缓存或仓库快照。定时更新不会回写仓库，已打开的页面需刷新。

同步时按网易云匿名播放权限过滤会员专享、付费及不可播放的歌曲，仅下载收费但可免费播放的歌曲仍会显示。

本机执行 npm run dev 预览修改。npm run preview 展示上一次 npm run build 的成品。

## 日常写作

用任意编辑器写好 Markdown，按下方格式填写文章信息，放入对应分册即可。开发服务器自动更新，推送 main 后触发 Pages 构建。私人草稿请放在仓库外，draft: true 只阻止站点展示和打包正文，无法隐藏公开仓库里的文件。

这里放本站全部数据。改这里就等于改站点，一般不用碰代码。

## 加一篇文章

把 `.md` 放进对应册的文件夹（如 `article/本編/`），开头写好这一段：

```markdown
---
title: 标题
published: 2026-11-28 21:00:00
description: 一句话摘要
tags: [随笔]
pinned: false
draft: false
---
```

**放在哪个文件夹，就属于哪一册**，不用另外声明。

设为 pinned: true 可在文集置顶，归档仍按日期排序。draft: true 的文章不参与展示。

## 分类与归档

在 data/article/ 下建一级文件夹，放入 Markdown 文件即可自动生成分类。需要自定义显示名称、启用严格校验或使用跨分类收录时，在 data/volumes.js 注册该目录。

文集默认展示全部公开文章，支持按分类、年份、标签和关键词筛选。归档收录全部非草稿文章。配置了 archiveOnly: true 的文件夹（例如旧稿）只在归档里列出，原文链接仍可公开访问。私人内容不要放入公开仓库。

## 相册和友链

把照片放到 data/photos/手帐/，文件名去掉扩展名后就是说明。也可在 structure.js 的 gallery 栏目中修改 album，更换整组照片。自动收录的图片排在手动条目 items 之前。只有两者都为空时才显示 examples，清空 examples 即可关闭示例。手动条目支持 image、title 和可选的 date。每页最多四张，点击查看大图，方向键切换，Esc 关闭。

友链的 links 条目支持 title、url、desc，可选 avatar 作为头像、date 作为相识日期。

## 加一个栏目

在 data/structure.js 的 contents 数组中加入一项。例如新建 data/pages/notes.md，直接写 Markdown 正文，再添加

```js
{ title: '随记', path: '/notes', tab: '#aabca6', desc: '零碎的想法', type: 'markdown', file: 'notes.md' },
```

保存后自动注册路由、目录、书签和翻页次序。path 必须唯一，建议小写英文。tab 是书签颜色，省略时只收进目录。书签太多可上下滚动。书签标题建议 2～4 字。

复制相册的 gallery 项可加图集，复制友链的 links 项可加链接集合。两者均可直接编辑 items 增删条目。需要定制交互的栏目可以省略 type，另建页面组件和路由。文章兼收在另一册时在开头写 volumes: [另一册名]。

## 加一种新层级

比如「相册 → 图集 → 图」：在 `structure.js` 里给那一页写 `children: '<数据源名>'`，再在 `src/utils/teams.js` 的 `sources` 里登记一行。

## 这里的文件

| 文件 | 管什么 |
| --- | --- |
| `structure.js` | 站点有哪几页、什么顺序、谁下面还挂着东西 |
| `volumes.js` | 文章分成哪几本、每本多厚 |
| `article/<册>/` | 文章本体 |

更细的规则见项目根目录的 `文档/01_开发文档.md`（本地保存，不进仓库）。
