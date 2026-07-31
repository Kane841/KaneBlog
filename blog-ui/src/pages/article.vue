<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Marked } from 'marked'
import { markedHighlight } from 'marked-highlight'
import hljs from 'highlight.js/lib/common'
const route = useRoute()
const router = useRouter()
import { FlickeringGrid } from '@/components/ui/flickering-grid'
import { ColourfulText } from '@/components/ui/colourful-text'
import { Text3d } from '@/components/ui/text-3d'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { BlurReveal } from '@/components/ui/blur-reveal'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { NeonBorder } from '@/components/ui/neon-border'
import { articleApi, type CommentFloor } from '@/api'

const articleId = Number(route.params.id)
const loading = ref(true)
const loadError = ref('')

const article = ref({
  id: articleId,
  title: '',
  author: '',
  avatar: '',
  publishedAt: '',
  views: 0,
  tags: [] as string[],
  content: '',
})

async function loadArticle() {
  loading.value = true
  loadError.value = ''
  try {
    const [detail, interaction, commentList] = await Promise.all([
      articleApi.detail(articleId),
      articleApi.interaction(articleId),
      articleApi.comments(articleId),
    ])
    article.value = detail
    liked.value = interaction.liked
    likeCount.value = interaction.likeCount
    favorited.value = interaction.favorited
    favoriteCount.value = interaction.favoriteCount
    comments.value = commentList
  } catch {
    loadError.value = '文章加载失败或不存在'
  } finally {
    loading.value = false
  }
}

onMounted(loadArticle)

// Markdown 渲染器：接入 highlight.js 代码块语法高亮
const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      const language = hljs.getLanguage(lang) ? lang : 'plaintext'
      return hljs.highlight(code, { language }).value
    },
  }),
)

// Markdown 渲染 + 目录提取：给 h2/h3 注入 id，供右侧目录点击导航
interface TocItem {
  id: string
  text: string
  level: number
}
const parsedArticle = computed(() => {
  const html = marked.parse(article.value.content) as string
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const toc: TocItem[] = []
  doc.body.querySelectorAll('h2, h3').forEach((el, idx) => {
    const id = `heading-${idx}`
    el.id = id
    toc.push({ id, text: el.textContent ?? '', level: el.tagName === 'H3' ? 3 : 2 })
  })
  // 代码块水平滚动条：复用全局 .neon-scroll-area 红黑主题滚动条（与 ScrollArea 组件同源）
  doc.body.querySelectorAll('pre').forEach((el) => {
    el.classList.add('neon-scroll-area')
  })
  return { html: doc.body.innerHTML, toc }
})

// 右侧目录展开/收起
const tocOpen = ref(false)

function scrollToHeading(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const liked = ref(false)
const likeCount = ref(0)
const favorited = ref(false)
const favoriteCount = ref(0)

async function toggleLike() {
  const res = await articleApi.toggleLike(articleId)
  liked.value = res.liked
  likeCount.value = res.count
}

async function toggleFavorite() {
  const res = await articleApi.toggleFavorite(articleId)
  favorited.value = res.favorited
  favoriteCount.value = res.count
}

// ========== 评论（楼中楼） ==========
const comments = ref<CommentFloor[]>([])

const commentText = ref('')
// 当前正在回复的楼层与目标用户；floorId 为 null 表示未处于楼中楼回复态
const replyTarget = ref<{ floorId: number; replyTo: string } | null>(null)
const replyText = ref('')

async function submitComment() {
  const text = commentText.value.trim()
  if (!text) return
  comments.value = await articleApi.comment(articleId, text)
  commentText.value = ''
}

function openReply(floorId: number, replyTo: string) {
  if (replyTarget.value?.floorId === floorId && replyTarget.value?.replyTo === replyTo) {
    replyTarget.value = null
    return
  }
  replyTarget.value = { floorId, replyTo }
  replyText.value = ''
}

async function submitReply(floor: CommentFloor) {
  const text = replyText.value.trim()
  if (!text || !replyTarget.value) return
  comments.value = await articleApi.comment(articleId, text, floor.id, replyTarget.value.replyTo)
  replyTarget.value = null
  replyText.value = ''
}

const commentCount = computed(() =>
  comments.value.reduce((sum, floor) => sum + 1 + floor.replies.length, 0),
)
</script>

<template>
  <div class="article-page">
    <FlickeringGrid color="#ff3c3c" :square-size="6" :grid-gap="8" :max-opacity="0.35" class="fixed inset-0 z-0" />
    <div class="relative z-10">
      <!-- ① Header: full width -->
      <section class="header-section">
        <InteractiveHoverButton text="主页" class="back-btn" @click="router.push('/')" />
        <div class="page-container">
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
            <Text3d tag="h1" text-color="#000" stroke-color="#fff" shadow-color="#dc2626" :stroke-size="4" :shadow1-size="3" :shadow2-size="6" :animate="false" hoverable class="page-title" text="Article" />
          </BlurReveal>
          <p class="page-subtitle"><ColourfulText :text="article.title" /></p>
        </div>
      </section>
      <div class="header-glow"></div>

      <!-- ②③④ Content with sidebars -->
      <div class="content-with-sidebars">
        <aside class="sidebar sidebar-left">
          <div class="sidebar-sticky" />
        </aside>

        <div class="main-content">
          <p v-if="loading" class="page-status">加载中...</p>
          <p v-else-if="loadError" class="page-status page-error">
            {{ loadError }}
            <button class="retry-btn" @click="loadArticle">重试</button>
            <button class="retry-btn" @click="router.push('/')">返回首页</button>
          </p>
          <template v-else>
          <!-- 文章正文 -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="article-section">
            <div class="page-container">
              <div class="plain-card">
                <div class="p-8">
                  <!-- 文章元信息 -->
                  <div class="article-meta">
                    <Avatar class="article-author-avatar size-10">
                      <AvatarImage :src="article.avatar" alt="author" />
                      <AvatarFallback>{{ article.author[0] }}</AvatarFallback>
                    </Avatar>
                    <div class="article-meta-info">
                      <span class="article-author">{{ article.author }}</span>
                      <span class="article-meta-sub">{{ article.publishedAt }} · {{ article.views }} 阅读</span>
                    </div>
                    <div class="article-tags">
                      <span v-for="tag in article.tags" :key="tag" class="article-tag">{{ tag }}</span>
                    </div>
                  </div>
                  <div class="article-divider"></div>
                  <!-- Markdown 正文 -->
                  <article class="markdown-body" v-html="parsedArticle.html"></article>
                </div>
              </div>
            </div>
          </section>
          </BlurReveal>

          <!-- 点赞 / 收藏 -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="actions-section">
            <div class="page-container">
              <div class="action-bar">
                <button :class="['action-btn', { active: liked }]" @click="toggleLike">
                  <svg viewBox="0 0 24 24" :fill="liked ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="action-icon"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
                  <span>{{ liked ? '已点赞' : '点赞' }} {{ likeCount }}</span>
                </button>
                <button :class="['action-btn', { active: favorited }]" @click="toggleFavorite">
                  <svg viewBox="0 0 24 24" :fill="favorited ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="action-icon"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                  <span>{{ favorited ? '已收藏' : '收藏' }} {{ favoriteCount }}</span>
                </button>
              </div>
            </div>
          </section>
          </BlurReveal>

          <!-- 评论区（楼中楼） -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="comments-section">
            <div class="page-container">
              <div class="plain-card">
                <div class="p-8">
                  <h3 class="comments-title">评论 <span class="comments-count">{{ commentCount }}</span></h3>

                  <!-- 发表评论 -->
                  <div class="comment-editor">
                    <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                      <textarea v-model="commentText" class="comment-input" rows="3" placeholder="写下你的评论..."></textarea>
                    </NeonBorder>
                    <div class="comment-editor-actions">
                      <InteractiveHoverButton text="发表评论" class="comment-submit-btn" @click="submitComment" />
                    </div>
                  </div>

                  <!-- 评论列表 -->
                  <div class="comment-list">
                    <div v-for="floor in comments" :key="floor.id" class="comment-floor">
                      <div class="comment-item">
                        <Avatar class="comment-avatar size-9">
                          <AvatarImage :src="floor.avatar" alt="avatar" />
                          <AvatarFallback>{{ floor.author[0] }}</AvatarFallback>
                        </Avatar>
                        <div class="comment-main">
                          <div class="comment-head">
                            <span class="comment-author">{{ floor.author }}</span>
                            <span class="comment-time">{{ floor.time }}</span>
                          </div>
                          <p class="comment-content">{{ floor.content }}</p>
                          <button class="comment-reply-btn" @click="openReply(floor.id, floor.author)">回复</button>
                        </div>
                      </div>

                      <!-- 楼中楼回复列表 -->
                      <div v-if="floor.replies.length" class="reply-list">
                        <div v-for="reply in floor.replies" :key="reply.id" class="comment-item reply-item">
                          <Avatar class="comment-avatar size-7">
                            <AvatarImage :src="reply.avatar" alt="avatar" />
                            <AvatarFallback>{{ reply.author[0] }}</AvatarFallback>
                          </Avatar>
                          <div class="comment-main">
                            <div class="comment-head">
                              <span class="comment-author">{{ reply.author }}</span>
                              <template v-if="reply.replyTo">
                                <span class="reply-arrow">回复</span>
                                <span class="reply-to">@{{ reply.replyTo }}</span>
                              </template>
                              <span class="comment-time">{{ reply.time }}</span>
                            </div>
                            <p class="comment-content">{{ reply.content }}</p>
                            <button class="comment-reply-btn" @click="openReply(floor.id, reply.author)">回复</button>
                          </div>
                        </div>
                      </div>

                      <!-- 楼中楼回复输入框 -->
                      <div v-if="replyTarget?.floorId === floor.id" class="reply-editor">
                        <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                          <textarea v-model="replyText" class="comment-input" rows="2" :placeholder="`回复 @${replyTarget.replyTo}...`"></textarea>
                        </NeonBorder>
                        <div class="comment-editor-actions">
                          <button class="reply-cancel-btn" @click="replyTarget = null">取消</button>
                          <InteractiveHoverButton text="回复" class="comment-submit-btn" @click="submitReply(floor)" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          </BlurReveal>
          </template>
        </div>

        <aside class="sidebar sidebar-right toc-sidebar" :class="{ open: tocOpen }" @click="tocOpen = !tocOpen">
          <div class="sidebar-sticky toc-sticky">
            <!-- 目录按钮：吸顶，始终在视野内；点击整个侧边栏均可展开/收起 -->
            <div class="toc-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="toc-arrow"><path d="m15 18-6-6 6-6"/></svg>
              <span class="sidebar-label">目录</span>
            </div>
            <!-- 展开时面板向左扩展 -->
            <div class="toc-panel-wrap">
              <nav class="toc-panel" @click.stop>
                <button
                  v-for="item in parsedArticle.toc"
                  :key="item.id"
                  :class="['toc-item', `toc-level-${item.level}`]"
                  @click="scrollToHeading(item.id)"
                >
                  {{ item.text }}
                </button>
                <p v-if="!parsedArticle.toc.length" class="toc-empty">暂无目录</p>
              </nav>
            </div>
          </div>
        </aside>
      </div>
    </div>

    <!-- ⑤ Footer -->
    <footer class="site-footer">
      <div class="footer-container">
        <p class="footer-copy">&copy; 2026 KaneBlog</p>
        <p class="footer-powered">Powered by Vue &amp; Spring Boot</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.article-page { min-height: 100svh; background: #000; position: relative; isolation: isolate; }
.page-container { max-width: 860px; margin: 0 auto; padding: 0 20px; }
.header-section { position: relative; padding: 80px 0 40px; text-align: center; background: rgba(0 0 0 / 0.6); backdrop-filter: blur(8px); }

.back-btn { position: absolute; top: 24px; left: 24px; }
:deep(.back-btn) { color: #000 !important; background: rgb(255 60 60) !important; border-color: rgb(255 60 60) !important; padding: 4px 18px !important; border-radius: 999px !important; font-size: 14px !important; }
:deep(.back-btn .bg-primary) { background: #000 !important; }
:deep(.back-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }
.header-glow { height: 1px; background: linear-gradient(90deg, transparent, rgba(255 60 60 / 0.6) 20%, rgba(255 60 60 / 0.8) 50%, rgba(255 60 60 / 0.6) 80%, transparent); box-shadow: 0 0 12px rgba(255 60 60 / 0.4), 0 0 30px rgba(255 60 60 / 0.15); }
.page-title { font-size: 72px; }
.page-subtitle { font-size: 24px; color: rgb(255 255 255 / 0.5); margin: 0; }
.page-status { text-align: center; font-size: 14px; color: rgb(156 163 175); padding: 80px 0; margin: 0; }
.page-error { color: rgb(255 120 120); }
.retry-btn { margin: 0 6px; padding: 4px 14px; border-radius: 999px; border: 1px solid rgba(255 60 60 / 0.5); background: none; color: rgb(255 60 60); font-size: 13px; cursor: pointer; }
.retry-btn:hover { background: rgb(255 60 60); color: #000; }

.content-with-sidebars { display: grid; grid-template-columns: 1fr 1060px 1fr; width: 100%; }
.main-content { min-width: 0; }
.sidebar { background: rgba(0 0 0 / 0.15); backdrop-filter: blur(4px); border-left: 1px solid rgba(255 255 255 / 0.03); border-right: 1px solid rgba(255 255 255 / 0.03); display: flex; justify-content: center; }
.sidebar-sticky { position: sticky; top: 32px; }
.sidebar-section { padding: 20px; }
.sidebar-label { font-size: 13px; color: rgb(255 255 255 / 0.35); letter-spacing: 1px; text-transform: uppercase; }

/* 普通内容卡（无光效、无手型光标，专注阅读） */
.plain-card { width: 100%; border: 1px solid rgba(255 60 60 / 0.25); border-radius: 16px; background: rgba(10 10 10 / 0.85); backdrop-filter: blur(4px); overflow: hidden; }

/* 右侧目录侧边栏：整栏可点击，展开时面板向左扩展 */
.toc-sidebar { cursor: pointer; justify-content: flex-end; transition: background 0.25s ease; }
.toc-sidebar:hover { background: rgba(255 60 60 / 0.05); }
.toc-sticky { align-self: flex-start; height: fit-content; padding: 20px 24px; display: flex; flex-direction: column; align-items: flex-end; gap: 12px; }
.toc-header { display: flex; align-items: center; gap: 6px; }
.toc-arrow { width: 14px; height: 14px; color: rgb(255 255 255 / 0.35); transition: transform 0.3s ease, color 0.2s; }
.toc-sidebar.open .toc-arrow { transform: rotate(180deg); }
.toc-sidebar:hover .sidebar-label,
.toc-sidebar:hover .toc-arrow { color: rgb(255 60 60); }
.toc-panel-wrap { width: 0; overflow: hidden; transition: width 0.35s ease; }
.toc-sidebar.open .toc-panel-wrap { width: 240px; }
.toc-panel { width: 240px; cursor: default; display: flex; flex-direction: column; gap: 2px; border-left: 2px solid rgba(255 60 60 / 0.25); }
.toc-item { display: block; width: 100%; text-align: left; border: none; background: none; padding: 6px 10px; font-size: 13px; color: rgb(255 255 255 / 0.55); cursor: pointer; border-radius: 0 8px 8px 0; transition: all 0.2s; line-height: 1.5; }
.toc-item:hover { color: rgb(255 60 60); background: rgba(255 60 60 / 0.08); }
.toc-level-3 { padding-left: 24px; font-size: 12.5px; color: rgb(255 255 255 / 0.4); }
.toc-empty { padding: 6px 10px; font-size: 12.5px; color: rgb(255 255 255 / 0.25); margin: 0; }

/* 文章正文卡 */
.article-section { padding: 40px 0 32px; }
.article-meta { display: flex; align-items: center; gap: 12px; }
.article-author-avatar { flex-shrink: 0; }
.article-meta-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.article-author { font-size: 15px; font-weight: 600; color: rgb(255 255 255 / 0.9); }
.article-meta-sub { font-size: 13px; color: rgb(255 255 255 / 0.4); }
.article-tags { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; }
.article-tag { padding: 3px 12px; border-radius: 999px; border: 1px solid rgba(255 60 60 / 0.4); color: rgb(255 255 255 / 0.7); font-size: 12px; }
.article-divider { height: 1px; background: rgba(255 255 255 / 0.08); margin: 20px 0 24px; }

/* Markdown 渲染样式（红黑主题） */
.markdown-body { font-size: 15.5px; line-height: 1.9; color: rgb(255 255 255 / 0.72); text-align: left; }
.markdown-body :deep(h2), .markdown-body :deep(h3) { scroll-margin-top: 24px; }
.markdown-body :deep(h2) { font-size: 24px; font-weight: 700; color: rgb(255 255 255 / 0.92); margin: 36px 0 16px; padding-left: 12px; border-left: 4px solid rgb(255 60 60); }
.markdown-body :deep(h3) { font-size: 19px; font-weight: 600; color: rgb(255 255 255 / 0.88); margin: 28px 0 12px; }
.markdown-body :deep(p) { margin: 0 0 16px; }
.markdown-body :deep(strong) { color: rgb(255 255 255 / 0.92); }
.markdown-body :deep(a) { color: rgb(255 60 60); text-decoration: none; border-bottom: 1px dashed rgba(255 60 60 / 0.5); }
.markdown-body :deep(ul), .markdown-body :deep(ol) { margin: 0 0 16px; padding-left: 24px; }
.markdown-body :deep(li) { margin: 6px 0; }
.markdown-body :deep(code) { padding: 2px 6px; border-radius: 6px; background: rgba(255 60 60 / 0.12); color: rgb(255 120 120); font-size: 14px; }
.markdown-body :deep(pre) { margin: 0 0 16px; padding: 16px 20px; border-radius: 12px; background: #0d0d0d; border: 1px solid rgba(255 255 255 / 0.08); overflow-x: auto; }
.markdown-body :deep(pre code) { padding: 0; background: transparent; color: rgb(255 255 255 / 0.85); font-size: 14px; line-height: 1.7; }
/* 代码高亮：highlight.js 红黑主题配色 */
.markdown-body :deep(.hljs-keyword),
.markdown-body :deep(.hljs-selector-tag),
.markdown-body :deep(.hljs-deletion) { color: rgb(255 90 90); }
.markdown-body :deep(.hljs-string),
.markdown-body :deep(.hljs-regexp),
.markdown-body :deep(.hljs-addition) { color: rgb(255 160 122); }
.markdown-body :deep(.hljs-title),
.markdown-body :deep(.hljs-title.function_),
.markdown-body :deep(.hljs-section) { color: rgb(255 200 120); }
.markdown-body :deep(.hljs-title.class_),
.markdown-body :deep(.hljs-type),
.markdown-body :deep(.hljs-built_in) { color: rgb(255 130 160); }
.markdown-body :deep(.hljs-number),
.markdown-body :deep(.hljs-literal),
.markdown-body :deep(.hljs-symbol) { color: rgb(240 128 128); }
.markdown-body :deep(.hljs-attr),
.markdown-body :deep(.hljs-attribute),
.markdown-body :deep(.hljs-variable),
.markdown-body :deep(.hljs-template-variable),
.markdown-body :deep(.hljs-property) { color: rgb(235 219 178); }
.markdown-body :deep(.hljs-comment),
.markdown-body :deep(.hljs-quote),
.markdown-body :deep(.hljs-meta) { color: rgb(255 255 255 / 0.35); font-style: italic; }
.markdown-body :deep(.hljs-doctag),
.markdown-body :deep(.hljs-strong) { font-weight: 600; }
.markdown-body :deep(.hljs-emphasis) { font-style: italic; }
.markdown-body :deep(blockquote) { margin: 0 0 16px; padding: 10px 16px; border-left: 4px solid rgb(255 60 60); background: rgba(255 60 60 / 0.06); border-radius: 0 8px 8px 0; color: rgb(255 255 255 / 0.6); }
.markdown-body :deep(blockquote p) { margin: 0; }
.markdown-body :deep(hr) { border: none; height: 1px; background: rgba(255 255 255 / 0.08); margin: 24px 0; }
.markdown-body :deep(img) { max-width: 100%; border-radius: 12px; }

/* 点赞 / 收藏 */
.actions-section { padding: 0 0 32px; }
.action-bar { display: flex; justify-content: center; gap: 20px; }
.action-btn { display: inline-flex; align-items: center; gap: 8px; padding: 10px 26px; border-radius: 999px; border: 1px solid rgba(255 255 255 / 0.15); background: rgba(255 255 255 / 0.04); color: rgb(255 255 255 / 0.65); font-size: 15px; cursor: pointer; transition: all 0.25s ease; }
.action-btn:hover { border-color: rgba(255 60 60 / 0.5); color: rgb(255 255 255 / 0.9); }
.action-btn.active { border-color: rgb(255 60 60); background: rgba(255 60 60 / 0.15); color: rgb(255 60 60); box-shadow: 0 0 16px rgba(255 60 60 / 0.25); }
.action-icon { width: 18px; height: 18px; flex-shrink: 0; }

/* 评论区 */
.comments-section { padding: 0 0 60px; }
.comments-title { font-size: 20px; font-weight: 700; color: rgb(255 255 255 / 0.9); margin: 0 0 20px; text-align: left; }
.comments-count { font-size: 14px; color: rgb(255 60 60); margin-left: 6px; }

.comment-editor { margin-bottom: 28px; }
.comment-input { width: 100%; padding: 12px 16px; border-radius: 8px; border: 1px solid transparent; background: #0d0d0d; color: rgb(255 255 255 / 0.9); font-size: 14.5px; outline: none; resize: vertical; box-sizing: border-box; font-family: inherit; transition: border-color 0.25s; }
.comment-input:focus { border-color: rgba(255 60 60 / 0.5); }
.comment-input::placeholder { color: rgb(255 255 255 / 0.2); }
.comment-editor-actions { display: flex; justify-content: flex-end; align-items: center; gap: 12px; margin-top: 10px; }
:deep(.comment-submit-btn) { color: #000 !important; background: rgb(255 60 60) !important; border: none !important; padding: 6px 20px !important; border-radius: 999px !important; font-size: 14px !important; }
:deep(.comment-submit-btn .bg-primary) { background: #000 !important; }
:deep(.comment-submit-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }

.comment-list { display: flex; flex-direction: column; gap: 4px; }
.comment-floor { padding: 16px 0; border-bottom: 1px solid rgba(255 255 255 / 0.06); }
.comment-floor:last-child { border-bottom: none; }
.comment-item { display: flex; gap: 12px; text-align: left; }
.comment-avatar { flex-shrink: 0; }
.comment-main { flex: 1; min-width: 0; }
.comment-head { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.comment-author { font-size: 14px; font-weight: 600; color: rgb(255 255 255 / 0.85); }
.reply-arrow { font-size: 13px; color: rgb(255 255 255 / 0.35); }
.reply-to { font-size: 14px; color: rgb(255 60 60 / 0.85); }
.comment-time { font-size: 12px; color: rgb(255 255 255 / 0.3); }
.comment-content { font-size: 14.5px; color: rgb(255 255 255 / 0.7); line-height: 1.8; margin: 6px 0 8px; }
.comment-reply-btn { border: none; background: none; padding: 0; font-size: 13px; color: rgb(255 255 255 / 0.35); cursor: pointer; transition: color 0.2s; }
.comment-reply-btn:hover { color: rgb(255 60 60); }

/* 楼中楼 */
.reply-list { margin: 12px 0 0 46px; padding: 4px 0 4px 16px; border-left: 2px solid rgba(255 60 60 / 0.25); display: flex; flex-direction: column; gap: 14px; }
.reply-item { padding: 0; }
.reply-editor { margin: 14px 0 0 46px; }
.reply-cancel-btn { border: none; background: none; font-size: 13px; color: rgb(255 255 255 / 0.4); cursor: pointer; transition: color 0.2s; }
.reply-cancel-btn:hover { color: rgb(255 255 255 / 0.7); }

.site-footer { position: relative; z-index: 1; border-top: 1px solid rgba(255 255 255 / 0.08); background: #000; padding: 40px 0; }
.footer-container { max-width: 860px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; }
.footer-copy { font-size: 14px; color: rgb(156 163 175); margin: 0; }
.footer-powered { font-size: 13px; color: rgb(107 114 128); margin: 0; }
</style>

<style>
#app { width: 100% !important; max-width: none !important; background: #000 !important; border-inline: none !important; }
</style>
