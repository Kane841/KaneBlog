<script setup lang="ts">
import { ref, reactive, computed, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
import { FlickeringGrid } from '@/components/ui/flickering-grid'
import { ColourfulText } from '@/components/ui/colourful-text'
import { Text3d } from '@/components/ui/text-3d'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { BlurReveal } from '@/components/ui/blur-reveal'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { NeonBorder } from '@/components/ui/neon-border'
import { FileUpload } from '@/components/ui/file-upload'
import { useAuth } from '@/composables/useAuth'
import { toast } from '@/components/ui/toast'
import { userApi, type ArticleSummary, type ReplyNotice } from '@/api'

// ========== 用户信息：优先取全局登录态，未登录时用占位数据 ==========
const { user: authUser, updateUser } = useAuth()
const user = computed(() => authUser.value ?? {
  id: 0,
  name: 'Kane',
  email: 'kane@example.com',
  avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Kane',
})

// ========== 展开式修改区：点击摘要卡入口后展开对应卡片 ==========
type EditorKey = 'avatar' | 'name' | 'password'
const activeEditor = ref<EditorKey | null>(null)
// 展开区锚点：展开后滚动到对应卡片处
const editorAnchor = ref<HTMLElement | null>(null)

function toggleEditor(key: EditorKey) {
  activeEditor.value = activeEditor.value === key ? null : key
  if (activeEditor.value) {
    nextTick(() => {
      editorAnchor.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }
}

// ========== 修改头像 ==========
const newAvatar = ref<File | null>(null)
const avatarSaved = ref(false)

function onAvatarChange(fileList: File[]) {
  newAvatar.value = fileList[0] ?? null
  avatarSaved.value = false
}

async function saveAvatar() {
  if (!newAvatar.value) return
  try {
    const { avatar } = await userApi.uploadAvatar(newAvatar.value)
    updateUser({ avatar })
    avatarSaved.value = true
    toast.success('头像保存成功')
  } catch {
    // http 层已 toast
  }
}

// ========== 修改用户名 ==========
const newName = ref('')
const nameError = ref('')
const nameSaved = ref(false)

async function handleNameSubmit() {
  nameSaved.value = false
  const name = newName.value.trim()
  if (!name) {
    nameError.value = '请输入新用户名'
    return
  }
  if (name.length < 2 || name.length > 20) {
    nameError.value = '用户名长度需为 2-20 个字符'
    return
  }
  try {
    await userApi.updateName(name)
    nameError.value = ''
    updateUser({ name })
    nameSaved.value = true
    newName.value = ''
    toast.success('用户名修改成功')
  } catch {
    // http 层已 toast
  }
}

// ========== 修改密码 ==========
const pwdForm = reactive({ oldPwd: '', newPwd: '', confirmPwd: '' })
const pwdError = ref('')
const pwdSaved = ref(false)

async function handlePwdSubmit() {
  pwdSaved.value = false
  if (!pwdForm.oldPwd || !pwdForm.newPwd || !pwdForm.confirmPwd) {
    pwdError.value = '请填写全部密码字段'
    return
  }
  if (pwdForm.newPwd.length < 6) {
    pwdError.value = '新密码长度至少 6 位'
    return
  }
  if (pwdForm.newPwd !== pwdForm.confirmPwd) {
    pwdError.value = '两次输入的新密码不一致'
    return
  }
  try {
    await userApi.updatePassword(pwdForm.oldPwd, pwdForm.newPwd)
    pwdError.value = ''
    pwdSaved.value = true
    pwdForm.oldPwd = ''
    pwdForm.newPwd = ''
    pwdForm.confirmPwd = ''
    toast.success('密码修改成功')
  } catch {
    // http 层已 toast
  }
}

// ========== 已收藏文章 ==========
const favorites = ref<ArticleSummary[]>([])
const replies = ref<ReplyNotice[]>([])
const dataLoading = ref(false)

async function loadProfileData() {
  dataLoading.value = true
  try {
    const [favList, replyList] = await Promise.all([userApi.favorites(), userApi.replies()])
    favorites.value = favList
    replies.value = replyList
  } catch {
    // http 层已 toast
  } finally {
    dataLoading.value = false
  }
}

onMounted(loadProfileData)

async function removeFavorite(id: number) {
  try {
    await userApi.removeFavorite(id)
    favorites.value = favorites.value.filter((item) => item.id !== id)
    toast.success('已取消收藏')
  } catch {
    // http 层已 toast
  }
}

// 右侧回复栏展开/收起（复用文章页目录侧边栏交互）
const replyOpen = ref(false)

function goReply(notice: ReplyNotice) {
  router.push(`/article/${notice.articleId}`)
}
</script>

<template>
  <div class="profile-page">
    <FlickeringGrid color="#ff3c3c" :square-size="6" :grid-gap="8" :max-opacity="0.35" class="fixed inset-0 z-0" />
    <div class="relative z-10">
      <!-- ① Header: full width -->
      <section class="header-section">
        <InteractiveHoverButton text="主页" class="back-btn" @click="router.push('/')" />
        <div class="page-container">
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
            <Text3d tag="h1" text-color="#000" stroke-color="#fff" shadow-color="#dc2626" :stroke-size="4" :shadow1-size="3" :shadow2-size="6" :animate="false" hoverable class="page-title" text="Profile" />
          </BlurReveal>
          <p class="page-subtitle"><ColourfulText text="个人中心 · 管理你的账号与收藏" /></p>
        </div>
      </section>
      <div class="header-glow"></div>

      <!-- ②③④ Content with sidebars -->
      <div class="content-with-sidebars">
        <aside class="sidebar sidebar-left">
          <div class="sidebar-sticky" />
        </aside>

        <div class="main-content">
          <!-- 个人信息摘要（置顶） -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="summary-section">
            <div class="page-container">
              <div class="plain-card">
                <div class="p-8">
                  <div class="summary-row">
                    <div class="profile-info-row">
                      <Avatar class="profile-avatar size-20">
                        <AvatarImage :src="user.avatar" alt="avatar" />
                        <AvatarFallback>{{ user.name[0] }}</AvatarFallback>
                      </Avatar>
                      <div class="profile-meta">
                        <span class="profile-name">{{ user.name }}</span>
                        <span class="profile-email">{{ user.email }}</span>
                      </div>
                    </div>
                    <!-- 修改入口：点击展开/收起下方对应修改卡片 -->
                    <div class="editor-entries">
                      <button :class="['editor-entry', { active: activeEditor === 'avatar' }]" @click="toggleEditor('avatar')">修改头像</button>
                      <button :class="['editor-entry', { active: activeEditor === 'name' }]" @click="toggleEditor('name')">修改用户名</button>
                      <button :class="['editor-entry', { active: activeEditor === 'password' }]" @click="toggleEditor('password')">修改密码</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
          </BlurReveal>

          <!-- 已收藏文章（第二） -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="favorites-section">
            <div class="page-container">
              <div class="plain-card">
                <div class="p-8">
                  <h3 class="card-heading">已收藏文章 <span class="heading-count">{{ favorites.length }}</span></h3>
                  <div class="favorite-list">
                    <div v-for="item in favorites" :key="item.id" class="favorite-item">
                      <div class="favorite-main" @click="router.push(`/article/${item.id}`)">
                        <span class="favorite-title">{{ item.title }}</span>
                        <div class="favorite-meta">
                          <span class="favorite-category">{{ item.category }}</span>
                          <span class="favorite-date">{{ item.publishedAt }}</span>
                        </div>
                      </div>
                      <button class="favorite-remove" title="取消收藏" @click="removeFavorite(item.id)">
                        <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="favorite-icon"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/></svg>
                      </button>
                    </div>
                    <p v-if="dataLoading" class="list-empty">加载中...</p>
                    <p v-else-if="!favorites.length" class="list-empty">暂无收藏，去首页逛逛吧</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
          </BlurReveal>

          <!-- 展开式修改区：点击摘要卡入口后才出现 -->
          <div ref="editorAnchor" class="editor-anchor">
          <Transition name="editor" mode="out-in">
            <!-- 修改头像 -->
            <section v-if="activeEditor === 'avatar'" key="avatar" class="editor-section">
              <div class="page-container">
                <div class="plain-card">
                  <div class="p-8">
                    <div class="card-heading-row">
                      <h3 class="card-heading no-margin">修改头像</h3>
                      <button class="editor-close" title="收起" @click="activeEditor = null">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="editor-close-icon"><path d="M18 6 6 18M6 6l12 12"/></svg>
                      </button>
                    </div>
                    <div class="avatar-upload">
                      <FileUpload
                        accept="image/*"
                        :multiple="false"
                        title="上传新头像"
                        description="拖拽图片到此处，或点击选择"
                        @on-change="onAvatarChange"
                      />
                    </div>
                    <div class="card-actions">
                      <p v-if="avatarSaved" class="form-success">头像已保存</p>
                      <InteractiveHoverButton text="保存头像" :class="newAvatar ? 'submit-btn' : 'submit-btn disabled'" @click="saveAvatar" />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <!-- 修改用户名 -->
            <section v-else-if="activeEditor === 'name'" key="name" class="editor-section">
              <div class="page-container">
                <div class="plain-card">
                  <div class="p-8">
                    <div class="card-heading-row">
                      <h3 class="card-heading no-margin">修改用户名</h3>
                      <button class="editor-close" title="收起" @click="activeEditor = null">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="editor-close-icon"><path d="M18 6 6 18M6 6l12 12"/></svg>
                      </button>
                    </div>
                    <form class="pwd-form" @submit.prevent="handleNameSubmit">
                      <div class="form-group">
                        <label class="form-label">新用户名 <span class="required">*</span></label>
                        <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                          <input type="text" v-model="newName" class="form-input" placeholder="2-20 个字符" />
                        </NeonBorder>
                      </div>
                      <p v-if="nameError" class="form-error">{{ nameError }}</p>
                      <p v-if="nameSaved" class="form-success">用户名已更新</p>
                      <div class="card-actions">
                        <InteractiveHoverButton text="保存用户名" class="submit-btn" @click="handleNameSubmit" />
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </section>

            <!-- 修改密码 -->
            <section v-else-if="activeEditor === 'password'" key="password" class="editor-section">
              <div class="page-container">
                <div class="plain-card">
                  <div class="p-8">
                    <div class="card-heading-row">
                      <h3 class="card-heading no-margin">修改密码</h3>
                      <button class="editor-close" title="收起" @click="activeEditor = null">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="editor-close-icon"><path d="M18 6 6 18M6 6l12 12"/></svg>
                      </button>
                    </div>
                    <form class="pwd-form" @submit.prevent="handlePwdSubmit">
                      <div class="form-group">
                        <label class="form-label">当前密码 <span class="required">*</span></label>
                        <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                          <input type="password" v-model="pwdForm.oldPwd" class="form-input" placeholder="请输入当前密码" autocomplete="current-password" />
                        </NeonBorder>
                      </div>
                      <div class="form-group">
                        <label class="form-label">新密码 <span class="required">*</span></label>
                        <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                          <input type="password" v-model="pwdForm.newPwd" class="form-input" placeholder="至少 6 位" autocomplete="new-password" />
                        </NeonBorder>
                      </div>
                      <div class="form-group">
                        <label class="form-label">确认新密码 <span class="required">*</span></label>
                        <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                          <input type="password" v-model="pwdForm.confirmPwd" class="form-input" placeholder="再次输入新密码" autocomplete="new-password" />
                        </NeonBorder>
                      </div>
                      <p v-if="pwdError" class="form-error">{{ pwdError }}</p>
                      <p v-if="pwdSaved" class="form-success">密码修改成功</p>
                      <div class="card-actions">
                        <InteractiveHoverButton text="确认修改" class="submit-btn" @click="handlePwdSubmit" />
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            </section>
          </Transition>
          </div>
        </div>

        <!-- 右侧回复栏：整栏可点击，展开时面板向左扩展（复用文章页目录设计） -->
        <aside class="sidebar sidebar-right reply-sidebar" :class="{ open: replyOpen }" @click="replyOpen = !replyOpen">
          <div class="sidebar-sticky reply-sticky">
            <div class="reply-header">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="reply-arrow"><path d="m15 18-6-6 6-6"/></svg>
              <span class="sidebar-label">回复</span>
              <span v-if="replies.length" class="reply-badge">{{ replies.length }}</span>
            </div>
            <div class="reply-panel-wrap">
              <div class="reply-panel" @click.stop>
                <button v-for="notice in replies" :key="notice.id" class="reply-notice" @click="goReply(notice)">
                  <div class="reply-notice-head">
                    <Avatar class="reply-notice-avatar size-6">
                      <AvatarImage :src="notice.avatar" alt="avatar" />
                      <AvatarFallback>{{ notice.from[0] }}</AvatarFallback>
                    </Avatar>
                    <span class="reply-notice-from">{{ notice.from }}</span>
                    <span class="reply-notice-time">{{ notice.time }}</span>
                  </div>
                  <p class="reply-notice-content">{{ notice.content }}</p>
                  <p class="reply-notice-article">来自《{{ notice.articleTitle }}》</p>
                </button>
                <p v-if="!replies.length" class="reply-empty">暂无新回复</p>
              </div>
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
.profile-page { min-height: 100svh; background: #000; position: relative; isolation: isolate; }
.page-container { max-width: 860px; margin: 0 auto; padding: 0 20px; }
.header-section { position: relative; padding: 80px 0 40px; text-align: center; background: rgba(0 0 0 / 0.6); backdrop-filter: blur(8px); }

.back-btn { position: absolute; top: 24px; left: 24px; }
:deep(.back-btn) { color: #000 !important; background: rgb(255 60 60) !important; border-color: rgb(255 60 60) !important; padding: 4px 18px !important; border-radius: 999px !important; font-size: 14px !important; }
:deep(.back-btn .bg-primary) { background: #000 !important; }
:deep(.back-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }
.header-glow { height: 1px; background: linear-gradient(90deg, transparent, rgba(255 60 60 / 0.6) 20%, rgba(255 60 60 / 0.8) 50%, rgba(255 60 60 / 0.6) 80%, transparent); box-shadow: 0 0 12px rgba(255 60 60 / 0.4), 0 0 30px rgba(255 60 60 / 0.15); }
.page-title { font-size: 72px; }
.page-subtitle { font-size: 24px; color: rgb(255 255 255 / 0.5); margin: 0; }

.content-with-sidebars { display: grid; grid-template-columns: 1fr 1060px 1fr; width: 100%; }
.main-content { min-width: 0; }
.sidebar { background: rgba(0 0 0 / 0.15); backdrop-filter: blur(4px); border-left: 1px solid rgba(255 255 255 / 0.03); border-right: 1px solid rgba(255 255 255 / 0.03); display: flex; justify-content: center; }
.sidebar-sticky { position: sticky; top: 32px; }
.sidebar-section { padding: 20px; }
.sidebar-label { font-size: 13px; color: rgb(255 255 255 / 0.35); letter-spacing: 1px; text-transform: uppercase; }

/* 普通内容卡（无光效、无手型光标） */
.plain-card { width: 100%; border: 1px solid rgba(255 60 60 / 0.25); border-radius: 16px; background: rgba(10 10 10 / 0.85); backdrop-filter: blur(4px); overflow: hidden; }
.card-heading { font-size: 20px; font-weight: 700; color: rgb(255 255 255 / 0.9); margin: 0 0 20px; text-align: left; }
.heading-count { font-size: 14px; color: rgb(255 60 60); margin-left: 6px; }

/* 个人信息摘要卡（置顶） */
.summary-section { padding: 40px 0 32px; }
.summary-row { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
.profile-info-row { display: flex; align-items: center; gap: 16px; }
.profile-avatar { flex-shrink: 0; transition: all 0.35s ease; box-shadow: 0 0 0 0 rgba(255 60 60 / 0); }
.profile-avatar:hover { transform: scale(1.08); box-shadow: 0 0 0 4px rgba(255 60 60 / 0.6), 0 0 24px rgba(255 60 60 / 0.3); }
.profile-meta { display: flex; flex-direction: column; gap: 4px; text-align: left; }
.profile-name { font-size: 20px; font-weight: 700; color: rgb(255 255 255 / 0.95); }
.profile-email { font-size: 14px; color: rgb(255 255 255 / 0.4); }

/* 修改入口按钮：点击展开/收起对应修改卡片 */
.editor-entries { display: flex; gap: 10px; flex-wrap: wrap; }
.editor-entry { padding: 8px 20px; border-radius: 999px; border: 1px solid rgba(255 60 60 / 0.5); background: rgba(10 10 10 / 0.9); color: rgb(255 255 255 / 0.75); font-size: 14px; white-space: nowrap; cursor: pointer; transition: all 0.2s; }
.editor-entry:hover { border-color: rgb(255 60 60); color: rgb(255 60 60); }
.editor-entry.active { background: rgb(255 60 60); border-color: rgb(255 60 60); color: #000; box-shadow: 0 0 14px rgba(255 60 60 / 0.45); }

/* 头像上传区：适配红黑暗色主题（同友链页） */
.avatar-upload { border: 1px solid rgba(255 60 60 / 0.25); border-radius: 10px; background: #0d0d0d; overflow: hidden; transition: border-color 0.25s; }
.avatar-upload:hover { border-color: rgba(255 60 60 / 0.5); }
.avatar-upload :deep(.group\/file) { padding: 20px; }
.avatar-upload :deep(.bg-white) { background: #161616 !important; }
.avatar-upload :deep(p) { color: rgb(255 255 255 / 0.55); }
.avatar-upload :deep(p.font-bold) { color: rgb(255 255 255 / 0.9); }
.avatar-upload :deep(.border-sky-400) { border-color: rgba(255 60 60 / 0.6) !important; }
.avatar-upload :deep(svg) { color: rgb(255 60 60); }

.card-actions { display: flex; justify-content: flex-end; align-items: center; gap: 12px; margin-top: 16px; }
:deep(.submit-btn) { color: #000 !important; background: rgb(255 60 60) !important; border: none !important; padding: 6px 22px !important; border-radius: 999px !important; font-size: 14px !important; }
:deep(.submit-btn .bg-primary) { background: #000 !important; }
:deep(.submit-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }
:deep(.submit-btn.disabled) { opacity: 0.4; pointer-events: none; }

/* 修改密码 / 用户名表单 */
.pwd-form { margin: 0; text-align: left; }
.form-group { margin-bottom: 18px; }
.form-label { display: block; font-size: 14px; color: rgb(255 255 255 / 0.6); margin-bottom: 6px; }
.required { color: rgb(255 60 60); }
.form-input { width: 100%; padding: 12px 16px; border-radius: 8px; border: 1px solid transparent; background: #0d0d0d; color: rgb(255 255 255 / 0.9); font-size: 15px; outline: none; transition: border-color 0.25s; box-sizing: border-box; font-family: inherit; }
.form-input:focus { border-color: rgba(255 60 60 / 0.5); }
.form-input::placeholder { color: rgb(255 255 255 / 0.2); }
.form-error { font-size: 13px; color: rgb(255 60 60); margin: 0 0 12px; text-align: center; }
.form-success { font-size: 13px; color: rgb(74 222 128); margin: 0; }

/* 已收藏文章 */
.favorites-section { padding: 0 0 32px; }
.favorite-list { display: flex; flex-direction: column; }
.favorite-item { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 1px solid rgba(255 255 255 / 0.06); }
.favorite-item:last-child { border-bottom: none; }
.favorite-main { flex: 1; min-width: 0; display: flex; align-items: center; justify-content: space-between; gap: 16px; cursor: pointer; text-align: left; }
.favorite-title { font-size: 15px; color: rgb(255 255 255 / 0.8); transition: color 0.2s; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.favorite-main:hover .favorite-title { color: rgb(255 60 60); }
.favorite-meta { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.favorite-category { padding: 2px 10px; border-radius: 999px; background: rgba(255 60 60 / 0.15); color: rgb(255 60 60); font-size: 12px; }
.favorite-date { font-size: 13px; color: rgb(255 255 255 / 0.35); }
.favorite-remove { flex-shrink: 0; border: none; background: none; padding: 4px; color: rgb(255 60 60); cursor: pointer; transition: all 0.2s; }
.favorite-remove:hover { transform: scale(1.15); filter: drop-shadow(0 0 6px rgba(255 60 60 / 0.6)); }
.favorite-icon { width: 18px; height: 18px; }
.list-empty { font-size: 14px; color: rgb(255 255 255 / 0.3); margin: 12px 0 0; text-align: center; }

/* 展开式修改区 */
.editor-anchor { scroll-margin-top: 24px; }
.editor-section { padding: 0 0 60px; }
.card-heading-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.card-heading.no-margin { margin: 0; }
.editor-close { border: none; background: none; padding: 4px; color: rgb(255 255 255 / 0.35); cursor: pointer; transition: color 0.2s; }
.editor-close:hover { color: rgb(255 60 60); }
.editor-close-icon { width: 18px; height: 18px; }
.editor-enter-active, .editor-leave-active { transition: opacity 0.25s ease, transform 0.25s ease; }
.editor-enter-from, .editor-leave-to { opacity: 0; transform: translateY(-10px); }

/* 右侧回复栏：整栏可点击，展开时面板向左扩展（同文章页目录） */
.reply-sidebar { cursor: pointer; justify-content: flex-end; transition: background 0.25s ease; }
.reply-sidebar:hover { background: rgba(255 60 60 / 0.05); }
.reply-sticky { align-self: flex-start; height: fit-content; padding: 20px 24px; display: flex; flex-direction: column; align-items: flex-end; gap: 12px; }
.reply-header { display: flex; align-items: center; gap: 6px; }
.reply-arrow { width: 14px; height: 14px; color: rgb(255 255 255 / 0.35); transition: transform 0.3s ease, color 0.2s; }
.reply-sidebar.open .reply-arrow { transform: rotate(180deg); }
.reply-sidebar:hover .sidebar-label,
.reply-sidebar:hover .reply-arrow { color: rgb(255 60 60); }
.reply-badge { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 999px; background: rgb(255 60 60); color: #000; font-size: 11px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
.reply-panel-wrap { width: 0; overflow: hidden; transition: width 0.35s ease; }
.reply-sidebar.open .reply-panel-wrap { width: 260px; }
.reply-panel { width: 260px; cursor: default; display: flex; flex-direction: column; gap: 4px; border-left: 2px solid rgba(255 60 60 / 0.25); }
.reply-notice { display: block; width: 100%; text-align: left; border: none; background: none; padding: 10px 12px; cursor: pointer; border-radius: 0 10px 10px 0; transition: background 0.2s; }
.reply-notice:hover { background: rgba(255 60 60 / 0.08); }
.reply-notice-head { display: flex; align-items: center; gap: 6px; }
.reply-notice-avatar { flex-shrink: 0; }
.reply-notice-from { font-size: 13px; font-weight: 600; color: rgb(255 255 255 / 0.85); }
.reply-notice-time { font-size: 11px; color: rgb(255 255 255 / 0.3); margin-left: auto; }
.reply-notice-content { font-size: 12.5px; color: rgb(255 255 255 / 0.6); line-height: 1.6; margin: 6px 0 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.reply-notice-article { font-size: 11.5px; color: rgb(255 60 60 / 0.75); margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.reply-empty { padding: 6px 12px; font-size: 12.5px; color: rgb(255 255 255 / 0.25); margin: 0; }

.site-footer { position: relative; z-index: 1; border-top: 1px solid rgba(255 255 255 / 0.08); background: #000; padding: 40px 0; }
.footer-container { max-width: 860px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; }
.footer-copy { font-size: 14px; color: rgb(156 163 175); margin: 0; }
.footer-powered { font-size: 13px; color: rgb(107 114 128); margin: 0; }
</style>
