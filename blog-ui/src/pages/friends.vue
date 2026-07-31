<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
const router = useRouter()
import { FlickeringGrid } from '@/components/ui/flickering-grid'
import { ColourfulText } from '@/components/ui/colourful-text'
import { Text3d } from '@/components/ui/text-3d'
import { GlareCard } from '@/components/ui/glare-card'
import { BlurReveal } from '@/components/ui/blur-reveal'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { AnimatedTestimonials } from '@/components/ui/animated-testimonials'
import { NeonBorder } from '@/components/ui/neon-border'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FileUpload } from '@/components/ui/file-upload'
import { toast } from '@/components/ui/toast'
import { friendApi, uploadApi, type FriendItem } from '@/api'

const friends = ref<FriendItem[]>([])
const loading = ref(false)
const loadError = ref('')

async function fetchFriends() {
  loading.value = true
  loadError.value = ''
  try {
    friends.value = await friendApi.list()
  } catch {
    loadError.value = '友链加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(fetchFriends)

// 申请友链弹窗
const showApplyDialog = ref(false)
const submitted = ref(false)
const applyForm = reactive({ name: '', url: '', avatar: null as File | null, message: '' })
const applyError = ref('')
const submitting = ref(false)

function onAvatarChange(fileList: File[]) {
  applyForm.avatar = fileList[0] ?? null
}

function openApplyDialog() {
  submitted.value = false
  applyError.value = ''
  showApplyDialog.value = true
}

function closeApplyDialog() {
  showApplyDialog.value = false
}

async function handleApplySubmit() {
  if (submitted.value || submitting.value) return
  if (!applyForm.name.trim() || !applyForm.url.trim() || !applyForm.message.trim()) {
    applyError.value = '昵称、站点链接和留言为必填项'
    return
  }
  submitting.value = true
  applyError.value = ''
  try {
    let avatar = ''
    if (applyForm.avatar) {
      const { url } = await uploadApi.image(applyForm.avatar)
      avatar = url
    }
    await friendApi.apply({
      name: applyForm.name.trim(),
      url: applyForm.url.trim(),
      avatar,
      message: applyForm.message.trim(),
    })
    submitted.value = true
    applyForm.name = ''
    applyForm.url = ''
    applyForm.avatar = null
    applyForm.message = ''
  } catch {
    // http 层已 toast
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="friends-page">
    <FlickeringGrid color="#ff3c3c" :square-size="6" :grid-gap="8" :max-opacity="0.35" class="fixed inset-0 z-0" />
    <div class="relative z-10">
      <!-- Header: full width -->
      <section class="header-section">
        <InteractiveHoverButton text="主页" class="back-btn" @click="router.push('/')" />
        <div class="page-container">
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
            <Text3d tag="h1" text-color="#000" stroke-color="#fff" shadow-color="#dc2626" :stroke-size="4" :shadow1-size="3" :shadow2-size="6" :animate="false" hoverable class="page-title" text="Friends" />
          </BlurReveal>
          <p class="page-subtitle"><ColourfulText text="友情链接" /></p>
        </div>
      </section>
      <div class="header-glow"></div>

      <!-- Content with sidebars -->
      <div class="content-with-sidebars">
        <aside class="sidebar sidebar-left">
          <div class="sidebar-sticky" />
        </aside>

        <div class="main-content">
          <!-- Friend Links -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="friends-section">
            <div class="page-container">
              <p v-if="loading" class="page-status">加载中...</p>
              <p v-else-if="loadError" class="page-status page-error">
                {{ loadError }}
                <button class="retry-btn" @click="fetchFriends">重试</button>
              </p>
              <GlareCard v-else :tilt="false" class="!p-0" style="width:100%;aspect-ratio:auto">
                <AnimatedTestimonials :testimonials="friends" autoplay :duration="5000" class="friend-testimonials" />
              </GlareCard>
            </div>
          </section>
          </BlurReveal>

          <!-- Apply -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="apply-section">
            <div class="page-container">
              <GlareCard :tilt="false" class="!p-0" style="width:100%;aspect-ratio:auto">
                <div class="p-8 apply-card" @click="openApplyDialog">
                  <h3 class="apply-title">申请友链</h3>
                  <p class="apply-text">欢迎交换友链！点击本卡片填写站点昵称、地址、头像链接与留言，提交后等待博主审核。</p>
                </div>
              </GlareCard>
            </div>
          </section>
          </BlurReveal>
        </div>

        <aside class="sidebar sidebar-right">
          <div class="sidebar-sticky" />
        </aside>
      </div>
    </div>

    <footer class="site-footer">
      <div class="footer-container">
        <p class="footer-copy">&copy; 2026 KaneBlog</p>
        <p class="footer-powered">Powered by Vue &amp; Spring Boot</p>
      </div>
    </footer>

    <!-- 申请友链弹窗 -->
    <Teleport to="body">
      <Transition name="apply-dialog">
        <div v-if="showApplyDialog" class="dialog-overlay" @click.self="closeApplyDialog" @keydown.esc="closeApplyDialog">
          <div class="dialog-panel" role="dialog" aria-modal="true" aria-label="申请友链">
            <button class="dialog-close" aria-label="关闭" @click="closeApplyDialog">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-5"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>

            <ScrollArea class="dialog-body">
            <template v-if="!submitted">
              <h3 class="dialog-title">申请友链</h3>
              <p class="dialog-subtitle">填写你的站点信息，审核通过后将展示在友链轮播中</p>
              <form class="dialog-form" @submit.prevent="handleApplySubmit">
                <div class="form-group">
                  <label class="form-label">昵称 / 站点名称 <span class="required">*</span></label>
                  <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                    <input type="text" v-model="applyForm.name" class="form-input" placeholder="请输入昵称或站点名称" />
                  </NeonBorder>
                </div>
                <div class="form-group">
                  <label class="form-label">站点链接 <span class="required">*</span></label>
                  <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                    <input type="url" v-model="applyForm.url" class="form-input" placeholder="https://example.com" />
                  </NeonBorder>
                </div>
                <div class="form-group">
                  <label class="form-label">留言 <span class="required">*</span></label>
                  <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                    <textarea v-model="applyForm.message" class="form-input form-textarea" rows="3" placeholder="写一段想展示在友链页的留言吧"></textarea>
                  </NeonBorder>
                </div>
                <div class="form-group">
                  <label class="form-label">头像</label>
                  <div class="avatar-upload">
                    <FileUpload
                      accept="image/*"
                      :multiple="false"
                      title="上传头像"
                      description="拖拽图片到此处，或点击选择（可选）"
                      @on-change="onAvatarChange"
                    />
                  </div>
                </div>
                <p v-if="applyError" class="form-error">{{ applyError }}</p>
                <InteractiveHoverButton text="提 交" class="dialog-submit-btn" @click="handleApplySubmit" />
              </form>
            </template>

            <template v-else>
              <div class="dialog-success">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="success-icon"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                <h3 class="dialog-title">提交成功</h3>
                <p class="dialog-subtitle">申请已收到，审核通过后你的站点将出现在友链轮播中</p>
                <InteractiveHoverButton text="关 闭" class="dialog-submit-btn" @click="closeApplyDialog" />
              </div>
            </template>
            </ScrollArea>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
.friends-page { min-height: 100svh; background: #000; position: relative; isolation: isolate; }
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

.friends-section { padding: 40px 0 60px; }
.page-status { text-align: center; font-size: 14px; color: rgb(156 163 175); padding: 48px 0; margin: 0; }
.page-error { color: rgb(255 120 120); }
.retry-btn { margin-left: 12px; padding: 4px 14px; border-radius: 999px; border: 1px solid rgba(255 60 60 / 0.5); background: none; color: rgb(255 60 60); font-size: 13px; cursor: pointer; }
.retry-btn:hover { background: rgb(255 60 60); color: #000; }
/* 暗色主题适配：昵称白色、链接红色、留言浅灰 */
:deep(.friend-testimonials h3) { color: rgb(255 255 255 / 0.95); }
:deep(.friend-testimonials a) { color: rgb(255 60 60 / 0.75); text-decoration: none; transition: color 0.25s; }
:deep(.friend-testimonials a:hover) { color: rgb(255 60 60); }
:deep(.friend-testimonials p) { color: rgb(255 255 255 / 0.6); }
:deep(.friend-testimonials button) { background: rgba(255 255 255 / 0.08); cursor: pointer; border: none; }
:deep(.friend-testimonials button:hover) { background: rgba(255 60 60 / 0.25); }
:deep(.friend-testimonials button svg) { color: rgb(255 255 255 / 0.75); }

.apply-section { padding: 0 0 60px; }
.apply-card { cursor: pointer; }
.apply-card:hover .apply-title { color: rgb(255 60 60); }
.apply-title { font-size: 18px; font-weight: 600; color: rgb(255 255 255 / 0.85); margin: 0 0 12px; transition: color 0.25s; }
.apply-text { font-size: 15px; color: rgb(255 255 255 / 0.55); line-height: 1.8; margin: 0; }

/* 申请友链弹窗 */
.dialog-overlay { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0 0 0 / 0.7); backdrop-filter: blur(6px); }
.dialog-panel { position: relative; width: 100%; max-width: 480px; border: 1px solid rgba(255 60 60 / 0.3); border-radius: 16px; background: #0a0a0a; padding: 36px; box-sizing: border-box; box-shadow: 0 0 40px rgba(255 60 60 / 0.15); }
.dialog-body { max-height: calc(90vh - 72px); padding-right: 6px; margin-right: -6px; }
.dialog-close { position: absolute; top: 16px; right: 16px; display: flex; align-items: center; justify-content: center; width: 32px; height: 32px; border: none; border-radius: 8px; background: rgba(255 255 255 / 0.06); color: rgb(255 255 255 / 0.6); cursor: pointer; transition: all 0.2s; }
.dialog-close:hover { background: rgba(255 60 60 / 0.2); color: rgb(255 60 60); }
.dialog-title { font-size: 22px; font-weight: 700; color: rgb(255 255 255 / 0.95); margin: 0 0 8px; text-align: center; }
.dialog-subtitle { font-size: 14px; color: rgb(255 255 255 / 0.45); margin: 0 0 24px; text-align: center; }
.dialog-form { margin: 0; }
.form-group { margin-bottom: 18px; }
.form-label { display: block; font-size: 14px; color: rgb(255 255 255 / 0.6); margin-bottom: 6px; }
.required { color: rgb(255 60 60); }
.form-input { width: 100%; padding: 12px 16px; border-radius: 8px; border: 1px solid transparent; background: #0d0d0d; color: rgb(255 255 255 / 0.9); font-size: 15px; outline: none; transition: border-color 0.25s; box-sizing: border-box; font-family: inherit; }
.form-input:focus { border-color: rgba(255 60 60 / 0.5); }
.form-input::placeholder { color: rgb(255 255 255 / 0.2); }
.form-textarea { resize: vertical; min-height: 80px; }

/* 头像上传区：适配红黑暗色主题 */
.avatar-upload { border: 1px solid rgba(255 60 60 / 0.25); border-radius: 10px; background: #0d0d0d; overflow: hidden; transition: border-color 0.25s; }
.avatar-upload:hover { border-color: rgba(255 60 60 / 0.5); }
.avatar-upload :deep(.group\/file) { padding: 20px; }
.avatar-upload :deep(.bg-white) { background: #161616 !important; }
.avatar-upload :deep(p) { color: rgb(255 255 255 / 0.55); }
.avatar-upload :deep(p.font-bold) { color: rgb(255 255 255 / 0.9); }
.avatar-upload :deep(.border-sky-400) { border-color: rgba(255 60 60 / 0.6) !important; }
.avatar-upload :deep(svg) { color: rgb(255 60 60); }
.form-error { font-size: 13px; color: rgb(255 60 60); margin: 0 0 12px; text-align: center; }
.dialog-submit-btn { width: 100%; margin-top: 4px; }
:deep(.dialog-submit-btn) { color: #000 !important; background: rgb(255 60 60) !important; border: none !important; padding: 10px 18px !important; border-radius: 10px !important; font-size: 15px !important; width: 100% !important; }
:deep(.dialog-submit-btn .bg-primary) { background: #000 !important; }
:deep(.dialog-submit-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }
.dialog-success { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 12px 0; }
.success-icon { width: 48px; height: 48px; color: rgb(255 60 60); margin-bottom: 12px; }

/* 弹窗过渡动画 */
.apply-dialog-enter-active, .apply-dialog-leave-active { transition: opacity 0.25s ease; }
.apply-dialog-enter-active .dialog-panel, .apply-dialog-leave-active .dialog-panel { transition: transform 0.25s ease, opacity 0.25s ease; }
.apply-dialog-enter-from, .apply-dialog-leave-to { opacity: 0; }
.apply-dialog-enter-from .dialog-panel, .apply-dialog-leave-to .dialog-panel { transform: scale(0.95) translateY(12px); opacity: 0; }

.site-footer { position: relative; z-index: 1; border-top: 1px solid rgba(255 255 255 / 0.08); background: #000; padding: 40px 0; }
.footer-container { max-width: 860px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; }
.footer-copy { font-size: 14px; color: rgb(156 163 175); margin: 0; }
.footer-powered { font-size: 13px; color: rgb(107 114 128); margin: 0; }
</style>

<style>
#app { width: 100% !important; max-width: none !important; background: #000 !important; border-inline: none !important; }
</style>
