export function pages404 () {
  return {
    name: 'pages-404',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      // Pages 会在任意深度的错误路径返回此文件。先回到站点根路径，供哈希路由和相对资源使用。
      const source = String(bundle['index.html'].source).replace('<head>',
        '<head>\n    <base href="/">\n    <script>history.replaceState(null, "", "/#/404")</script>')
      this.emitFile({ type: 'asset', fileName: '404.html', source })
    }
  }
}
