import { createRouter, createWebHashHistory } from "vue-router";

import { contents } from '../../data/structure'
const routes = [
  ...contents.filter(item => item.type).map(section => ({
    path: section.path,
    component: () => import('../views/SectionView.vue'),
    props: { section },
    meta: { chapter: section.title }
  })),
  { path: '/archive', name: 'archive', component: () => import('../views/ArchiveView.vue'), meta: { chapter: '归档' } },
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
    meta: { chapter: "目录" },
  },
  {
    path: "/shelf",
    name: "shelf",
    component: () => import("../views/ShelfView.vue"),
    meta: { chapter: "书架" },
  },
  {
    path: "/shelf/:volume",
    name: "volume",
    component: () => import("../views/VolumeView.vue"),
    meta: { chapter: "册" },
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
    meta: { chapter: "关于" },
  },
  // 旧地址，别让老链接 404
  { path: "/articles", redirect: "/shelf" },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return false
  },
});

export default router;
