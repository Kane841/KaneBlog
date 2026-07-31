import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/pages/index.vue'),
  },
  {
    path: '/about',
    name: 'about',
    component: () => import('@/pages/about.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/login.vue'),
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/pages/register.vue'),
  },
  {
    path: '/friends',
    name: 'friends',
    component: () => import('@/pages/friends.vue'),
  },
  {
    path: '/article/:id',
    name: 'article',
    component: () => import('@/pages/article.vue'),
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/pages/profile.vue'),
  },
  {
    path: '/admin',
    component: () => import('@/pages/admin/AdminLayout.vue'),
    redirect: '/admin/dashboard',
    children: [
      { path: 'dashboard', name: 'admin-dashboard', component: () => import('@/pages/admin/dashboard.vue') },
      { path: 'articles', name: 'admin-articles', component: () => import('@/pages/admin/articles.vue') },
      { path: 'categories', name: 'admin-categories', component: () => import('@/pages/admin/categories.vue') },
      { path: 'tags', name: 'admin-tags', component: () => import('@/pages/admin/tags.vue') },
      { path: 'friends', name: 'admin-friends', component: () => import('@/pages/admin/friends.vue') },
      { path: 'users', name: 'admin-users', component: () => import('@/pages/admin/users.vue') },
      { path: 'settings', name: 'admin-settings', component: () => import('@/pages/admin/settings.vue') },
    ],
  },
  // 编辑器为全屏独立页（不嵌 AdminLayout），/admin 前缀使其受同一守卫保护
  {
    path: '/admin/editor/:id?',
    name: 'admin-editor',
    component: () => import('@/pages/admin/editor.vue'),
  },
  // 404 兜底：未匹配的所有路径
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/not-found.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// 管理后台守卫：未登录去登录页，非博主回首页（404 兜底页不拦截）
router.beforeEach((to) => {
  if (to.name !== 'not-found' && to.path.startsWith('/admin')) {
    const { isLoggedIn, user } = useAuth()
    if (!isLoggedIn.value) return '/login'
    if (user.value?.role !== 'ADMIN') return '/'
  }
})

export default router
