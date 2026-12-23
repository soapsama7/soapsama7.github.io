import { createRouter, createWebHashHistory } from "vue-router";
import { readPosition } from '../utils/reading'

import { contents } from '../../data/structure'
import { cover } from '../../data/cover'
import { isArchived, resolveDir } from '../../data/volumes'
const flow = cover.layout === 'poster'
const sectionLink = path => to => ({
  name: 'cover', query: { ...to.query, section: path.slice(1), volume: to.params.volume }
})
const routes = [
  ...contents.filter(item => flow && item.type && item.tab).map(item => ({
    path: item.path, redirect: sectionLink(item.path)
  })),
  ...contents.filter(item => item.type && !(flow && item.tab)).map(section => ({
    path: section.path,
    component: section.type === 'gallery' ? () => import('../views/GalleryView.vue') : () => import('../views/SectionView.vue'),
    props: { section },
    meta: { chapter: section.title, folio: true }
  })),
  {
    path: '/archive', name: 'archive',
    redirect: ({query}) => ({
      name: flow ? 'cover' : 'shelf',
      query: { ...query, section:'shelf', archive:'1', archiveVolume:query.volume, volume:undefined }
    })
  },
  {
    path: "/",
    name: "cover",
    component: () => import("../views/CoverView.vue"),
    meta: { chapter: "封面" },
  },
  {
    path: "/contents",
    name: "contents",
    component: () => import("../views/ContentsView.vue"),
    meta: { chapter: '目录', folio: true },
  },
  {
    path: "/shelf",
    name: "shelf",
    ...(flow ? { redirect: sectionLink('/shelf') } : { component: () => import("../views/ShelfView.vue") }),
    meta: { chapter: "文集", folio: true },
  },
  {
    path: "/shelf/:volume",
    name: "volume",
    ...(flow ? { redirect: sectionLink('/shelf') } : { component: () => import("../views/ShelfView.vue") }),
    meta: { chapter: "册", folio: true },
  },
  {
    path: "/article/:volume/:slug",
    name: "article",
    component: () => import("../views/ArticleView.vue"),
    meta: { chapter: "文章" },
  },
  {
    path: "/colophon",
    name: "colophon",
    component: () => import("../views/ColophonView.vue"),
    meta: { chapter: '关于', folio: true },
  },
  // 旧地址，别让老链接 404
  { path: "/articles", redirect: "/shelf" },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.name === 'article') {
      if (savedPosition) return savedPosition
      if (typeof to.query.heading === 'string') {
        const el = document.getElementById('heading-' + to.query.heading)
        if (el) {
          el.scrollIntoView({block:'start', behavior:'instant'})
          return false
        }
      }
      const height = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
      return { top: height * readPosition(to.params).ratio, left: 0 }
    }
    if (from.name === 'article') return { top: 0, left: 0 }
    return false
  },
});

router.beforeEach(to => {
  const dir = resolveDir(to.params.volume)
  if (dir !== to.params.volume) {
    return { name:to.name, params:{...to.params, volume:dir}, query:to.query, hash:to.hash }
  }
  const query = { ...to.query }
  for (const field of ['volume','archiveVolume']) query[field] = resolveDir(query[field])
  if (query.volume !== to.query.volume || query.archiveVolume !== to.query.archiveVolume)
    return { path:to.path, query, hash:to.hash }
  const volume = to.name === 'volume' ? to.params.volume : to.query.volume
  if ((to.name === 'cover' || to.name === 'volume') && isArchived(volume)) {
    return { name:'archive', query:{ volume, p:to.query.p } }
  }
})

export default router;
