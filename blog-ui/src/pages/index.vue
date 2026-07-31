<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
import { LampEffect } from '@/components/ui/lamp-effect'
import { Text3d } from '@/components/ui/text-3d'
import { ColourfulText } from '@/components/ui/colourful-text'
import { StarsBackground } from '@/components/ui/bg-stars'
import { CardContainer, CardBody, CardItem } from '@/components/ui/card-3d'
import { GlowBorder } from '@/components/ui/glow-border'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { Pagination } from '@/components/ui/pagination'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/composables/useAuth'
import { toast } from '@/components/ui/toast'
import { authApi, articleApi, type ArticleSummary } from '@/api'
import HomeQueryPanel from '@/components/home/HomeQueryPanel.vue'

const { user, isLoggedIn, logout: clearAuth } = useAuth()

const selectedCategories = ref<string[]>([])
const selectedTags = ref<string[]>([])
const keyword = ref('')
const archiveYear = ref<number | undefined>()
const archiveMonth = ref<number | undefined>()
const articles = ref<ArticleSummary[]>([])
const loading = ref(false)
const loadError = ref('')

function goProfile() {
  router.push('/profile')
}

async function logout() {
  try {
    await authApi.logout({ silent: true })
  } catch {
    // 登出失败仍清除本地态
  }
  clearAuth()
  toast.success('已退出登录')
}

// ========== 文章列表 ==========
const PAGE_SIZE = 10
const page = ref(1)
const total = ref(0)
const pagedArticles = computed(() => articles.value)

async function fetchArticles() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await articleApi.list(page.value, PAGE_SIZE, {
      categories: selectedCategories.value.length ? selectedCategories.value : undefined,
      tags: selectedTags.value.length ? selectedTags.value : undefined,
      keyword: keyword.value.trim() || undefined,
      year: archiveYear.value,
      month: archiveMonth.value,
    })
    articles.value = res.list
    total.value = res.total
  } catch {
    loadError.value = '文章加载失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

onMounted(fetchArticles)
watch(page, fetchArticles)
watch([selectedCategories, selectedTags, archiveYear, archiveMonth], () => {
  page.value = 1
  fetchArticles()
}, { deep: true })

function onSearch() {
  page.value = 1
  fetchArticles()
}

function onPageChange(p: number) {
  page.value = p
  document.querySelector('.home-query-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="home">
    <LampEffect>
      <!-- top nav placeholder -->
      <div class="absolute top-0 left-0 right-0 z-50 flex flex-col items-end gap-4 px-8 py-5">
        <div class="flex gap-6">
          <InteractiveHoverButton v-if="!isLoggedIn" text="登录" class="nav-btn" @click="router.push('/login')" />
          <InteractiveHoverButton text="关于" class="nav-btn" @click="router.push('/about')" />
          <InteractiveHoverButton text="友链" class="nav-btn" @click="router.push('/friends')" />
        </div>
        <!-- 已登录：头像悬停展开“个人 / 登出”菜单 -->
        <div v-if="isLoggedIn && user" class="user-menu">
          <Avatar class="hero-avatar size-14">
            <AvatarImage :src="user.avatar" alt="user avatar" />
            <AvatarFallback>{{ user.name.charAt(0).toUpperCase() }}</AvatarFallback>
          </Avatar>
          <div class="user-menu-panel">
            <button class="user-menu-btn" @click="goProfile">个人</button>
            <button v-if="user.role === 'ADMIN'" class="user-menu-btn" @click="router.push('/admin')">管理</button>
            <button class="user-menu-btn" @click="logout">登出</button>
          </div>
        </div>
      </div>
      <Text3d tag="h1" text-color="#000" stroke-color="#fff" shadow-color="#dc2626" :stroke-size="5" :shadow1-size="5" :shadow2-size="10" :animate="false" hoverable class="hero-title" text="KaneBlog" />
      <p class="hero-desc"><ColourfulText text="技术笔记 · 项目复盘 · 随笔" /></p>
    </LampEffect>

    <div class="relative">
    <StarsBackground class="!h-auto !min-h-[400px] !pt-12 !pb-16">
      <div class="article-container">
        <HomeQueryPanel
          v-model:categories="selectedCategories"
          v-model:tags="selectedTags"
          v-model:keyword="keyword"
          v-model:year="archiveYear"
          v-model:month="archiveMonth"
          @search="onSearch"
        />

        <p v-if="loading && !pagedArticles.length" class="list-status">加载中...</p>
        <p v-else-if="loadError" class="list-status list-error">
          {{ loadError }}
          <button class="retry-btn" @click="fetchArticles">重试</button>
        </p>
        <template v-else>
          <div class="article-list" :class="{ 'is-loading': loading }">
            <CardContainer container-class="!p-0 !h-full !items-stretch" class="!h-full !w-full !items-stretch cursor-pointer" v-for="a in pagedArticles" :key="a.id" @click="router.push(`/article/${a.id}`)">
              <CardBody class="!h-full !w-full !rounded-xl !border !border-white/10 !bg-white/[0.04] !backdrop-blur-sm">
                <CardItem :translate-z="40" class="!h-full !w-full">
                  <div class="card-inner">
                    <div class="card-thumbnail"><div class="thumbnail-placeholder" /></div>
                    <div class="card-body">
                      <h2 class="card-title">{{ a.title }}</h2>
                      <p class="card-summary">{{ a.summary }}</p>
                      <div class="card-meta">
                        <div class="meta-left">
                          <span class="meta-category">{{ a.category }}</span>
                          <span>{{ a.publishedAt }}</span>
                          <span>{{ a.views }} 阅读</span>
                        </div>
                        <div class="meta-tags">
                          <span v-for="t in a.tags" :key="t" class="tag">{{ t }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardItem>
                <GlowBorder color="#ef4444" :border-radius="12" :border-width="1" :duration="8" />
              </CardBody>
            </CardContainer>
          </div>
          <p v-if="!loading && pagedArticles.length === 0" class="list-empty">暂无符合条件的文章</p>
        </template>
        <p v-if="loading && pagedArticles.length" class="list-status list-loading-hint">加载中...</p>
        <Pagination
          v-if="!loadError && total > 0"
          :page="page"
          :total="total"
          :page-size="PAGE_SIZE"
          :loading="loading"
          @update:page="onPageChange"
        />
      </div>
    </StarsBackground>
    <GlowBorder color="#ef4444" :border-width="1" :duration="8" />
    </div>

    <footer class="site-footer">
      <div class="footer-container">
        <p class="footer-copy">&copy; 2026 KaneBlog</p>
        <p class="footer-powered">Powered by Vue &amp; Spring Boot</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.hero-title { font-size: 120px; font-weight: 700; margin: 0; }
.hero-desc { font-size: 30px; margin: 0; transform: translateY(70px); }

:deep(.nav-btn) {
  color: #000 !important;
  background: rgb(255 60 60) !important;
  border-color: rgb(255 60 60) !important;
  padding: 4px 18px !important;
  border-radius: 999px !important;
  font-size: 14px !important;
}
:deep(.nav-btn .bg-primary) {
  background: #000 !important;
}
:deep(.nav-btn .text-primary-foreground) {
  background: #000 !important;
  color: rgb(255 60 60) !important;
}

/* 用户头像菜单：复用关于页博主头像的红色光圈悬停效果 */
.user-menu { position: relative; }
.hero-avatar { cursor: pointer; transition: all 0.35s ease; box-shadow: 0 0 0 0 rgba(255 60 60 / 0); }
.user-menu:hover .hero-avatar { transform: scale(1.12); box-shadow: 0 0 0 3px rgba(255 60 60 / 0.6), 0 0 20px rgba(255 60 60 / 0.3); }
/* 面板用 padding-top 衔接头像，避免悬停移入时中断 hover；纵向单列 + 右对齐，防止三按钮出画 */
.user-menu-panel {
  position: absolute; top: 100%; right: 0; display: flex; flex-direction: column; gap: 8px;
  padding: 10px 4px 4px 4px;
  opacity: 0; visibility: hidden; transition: all 0.25s ease;
}
.user-menu:hover .user-menu-panel { opacity: 1; visibility: visible; }
.user-menu-btn {
  padding: 5px 16px; border-radius: 999px; border: 1px solid rgba(255 60 60 / 0.5);
  background: rgba(10 10 10 / 0.9); color: rgb(255 255 255 / 0.75);
  font-size: 13px; white-space: nowrap; cursor: pointer; transition: all 0.2s;
  width: 100%; text-align: center;
}
.user-menu-btn:hover { background: rgb(255 60 60); border-color: rgb(255 60 60); color: #000; box-shadow: 0 0 14px rgba(255 60 60 / 0.45); }

.article-container { max-width: 960px; margin: 0 auto; padding: 0 20px; }
.article-list { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; align-items: stretch; transition: opacity 0.2s; }
.article-list.is-loading { opacity: 0.55; pointer-events: none; }
.card-inner { display: flex; gap: 16px; padding: 16px; height: 200px; box-sizing: border-box; align-items: stretch; overflow: hidden; }
.card-thumbnail { flex-shrink: 0; width: 140px; border-radius: 8px; overflow: hidden; }
.thumbnail-placeholder { width: 100%; height: 100%; min-height: 100%; background: linear-gradient(135deg, #b1bceb, #218cbe); opacity: 0.3; }
.card-body { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.card-title { font-size: 20px; font-weight: 600; color: rgb(255 255 255 / 0.9); margin: 0 0 6px; cursor: pointer; line-height: 1.4; min-height: calc(20px * 1.4 * 2); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-title:hover { color: rgb(239 68 68 / 0.9); }
.card-summary { font-size: 14px; color: rgb(156 163 175); margin: 0 0 8px; line-height: 1.6; min-height: calc(14px * 1.6 * 2); flex: 1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.card-meta { display: flex; flex-direction: column; gap: 6px; margin-top: auto; width: 100%; min-height: 44px; font-size: 12px; color: rgb(107 114 128); }
.meta-left { display: flex; align-items: center; gap: 12px; flex-wrap: nowrap; white-space: nowrap; overflow: hidden; }
.meta-tags { display: flex; flex-wrap: wrap; gap: 6px; }
.meta-category { flex-shrink: 0; white-space: nowrap; padding: 2px 8px; border-radius: 4px; background: rgba(239 68 68 / 0.15); color: rgb(239 68 68); font-size: 11px; }
.tag { padding: 2px 8px; border-radius: 3px; background: rgba(55 65 81 / 0.5); color: rgb(156 163 175); font-size: 11px; white-space: nowrap; }
.list-empty { text-align: center; font-size: 14px; color: rgb(156 163 175); padding: 40px 0 8px; margin: 0; }
.list-status { text-align: center; font-size: 14px; color: rgb(156 163 175); padding: 48px 0; margin: 0; }
.list-loading-hint { padding: 16px 0 0; font-size: 13px; }
.list-error { color: rgb(255 120 120); }
.retry-btn { margin-left: 12px; padding: 4px 14px; border-radius: 999px; border: 1px solid rgba(255 60 60 / 0.5); background: none; color: rgb(255 60 60); font-size: 13px; cursor: pointer; }
.retry-btn:hover { background: rgb(255 60 60); color: #000; }
.site-footer { border-top: 1px solid rgba(255 255 255 / 0.1); background: #0a0a0a; padding: 32px 0; }
.footer-container { max-width: 800px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; }
.footer-copy { font-size: 14px; color: rgb(156 163 175); margin: 0; }
.footer-powered { font-size: 13px; color: rgb(107 114 128); margin: 0; }
</style>

