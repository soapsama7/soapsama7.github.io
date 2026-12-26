import { createRouter, createWebHashHistory } from "vue-router";
import { readPosition } from '../utils/reading'
import { connectReadingViews } from './readingTransition'

import { contents } from '../../data/structure'
import { setPageTitle } from '../nav'
import { isArchived, resolveDir } from '../../data/volumes'
const sectionLink = path => to => ({
  name: 'cover', query: { ...to.query, section: path.slice(1), volume: to.params.volume }
})
const routes = [
  ...contents.filter(item => item.type !== 'shelf').map(item => ({
    path: item.path, redirect: sectionLink(item.path)
  })),
  {
    path: '/archive', name: 'archive',
    redirect: ({query}) => ({
      name: 'cover',
      query: { ...query, section:'shelf', archive:'1', archiveVolume:query.volume, volume:undefined }
    })
  },
  {
    path: "/",
    name: "cover",
    component: () => import("../components/HomeFlow.vue"),
    meta: { chapter: "封面" },
  },
  { path: '/shelf', name: 'shelf', redirect: sectionLink('/shelf') },
  { path: '/shelf/:volume', name: 'volume', redirect: sectionLink('/shelf') },
  {
    path: "/article/:volume/:slug",
    name: "article",
    component: () => import("../views/ArticleView.vue"),
    meta: { chapter: "文章" },
  },
  // 旧地址，别让老链接 404
  { path: "/articles", redirect: "/shelf" },
  {
    path: "/:pathMatch(.*)*", name: "missing",
    component: () => import("../views/NotFound.vue"),
    meta: { chapter: "404 · 找不到这一页" },
  },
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

router.beforeEach(async to => {
  const dir = resolveDir(to.params.volume)
  if (dir !== to.params.volume) {
    return { name:to.name, params:{...to.params, volume:dir}, query:to.query, hash:to.hash }
  }
  if (to.name === 'article') {
    const { getPost } = await import('../utils/posts')
    if (!getPost(dir, to.params.slug)) {
      return { name: 'missing', params: { pathMatch: ['article', dir, to.params.slug] }, query: to.query, hash: to.hash }
    }
  }
  const query = { ...to.query }
  for (const field of ['volume','archiveVolume']) query[field] = resolveDir(query[field])
  if (query.volume !== to.query.volume || query.archiveVolume !== to.query.archiveVolume)
    return { path:to.path, query, hash:to.hash }
  const volume = to.query.volume
  if (to.name === 'cover' && isArchived(volume)) {
    return { name:'archive', query:{ volume, p:to.query.p } }
  }
})

router.afterEach((to, from) => {
  if (to.path !== from.path || !from.matched.length) setPageTitle(to.meta.chapter)
})

connectReadingViews(router)
export default router
