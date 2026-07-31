<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { FlickeringGrid } from '@/components/ui/flickering-grid'
import { LampEffect } from '@/components/ui/lamp-effect'
import { Text3d } from '@/components/ui/text-3d'
import { ColourfulText } from '@/components/ui/colourful-text'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { NeonBorder } from '@/components/ui/neon-border'
import { toast } from '@/components/ui/toast'
import { authApi } from '@/api'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { login } = useAuth()
const username = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)

async function handleRegister() {
  if (!username.value.trim() || !email.value.trim() || !password.value) {
    toast.error('请填写完整的注册信息')
    return
  }
  if (password.value.length < 6) {
    toast.error('密码至少 6 位')
    return
  }
  if (password.value !== confirmPassword.value) {
    toast.error('两次输入的密码不一致')
    return
  }
  if (loading.value) return
  loading.value = true
  try {
    const { token, user } = await authApi.register(username.value.trim(), email.value.trim(), password.value)
    login(user, token)
    toast.success('注册成功，欢迎加入！')
    router.push('/')
  } catch {
    // 错误提示已由 http 层统一 toast
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="register-page">
    <FlickeringGrid color="#ff3c3c" :square-size="6" :grid-gap="8" :max-opacity="0.35" class="fixed inset-0 z-0" />
    <div class="relative z-10 flex min-h-screen flex-col">
      <!-- Hero -->
      <LampEffect class="register-lamp">
        <div class="absolute top-0 left-0 right-0 z-50 flex justify-start px-8 py-5">
          <InteractiveHoverButton text="返回" class="nav-btn" @click="router.back()" />
        </div>
        <Text3d tag="h1" text-color="#000" stroke-color="#fff" shadow-color="#dc2626" :stroke-size="4" :shadow1-size="3" :shadow2-size="6" :animate="false" hoverable class="register-title" text="Register" />
        <p class="register-subtitle"><ColourfulText text="注册" /></p>
      </LampEffect>

      <!-- Register Form -->
      <main class="register-main">
          <div class="register-card">
              <form class="register-form" @submit.prevent="handleRegister">
                <div class="form-group">
                  <label class="form-label">用户名</label>
                  <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                    <input type="text" v-model="username" class="form-input" placeholder="请输入用户名" />
                  </NeonBorder>
                </div>
                <div class="form-group">
                  <label class="form-label">邮箱</label>
                  <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                    <input type="text" v-model="email" class="form-input" placeholder="请输入邮箱" />
                  </NeonBorder>
                </div>
                <div class="form-group">
                  <label class="form-label">密码</label>
                  <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                    <input type="password" v-model="password" class="form-input" placeholder="请输入密码" />
                  </NeonBorder>
                </div>
                <div class="form-group">
                  <label class="form-label">确认密码</label>
                  <NeonBorder color1="#ff3c3c" color2="#ff0a54" animation-type="full" class="block h-auto max-w-none neon-input-wrap">
                    <input type="password" v-model="confirmPassword" class="form-input" placeholder="请再次输入密码" />
                  </NeonBorder>
                </div>
                <InteractiveHoverButton text="注 册" class="register-submit-btn" @click="handleRegister" />
                <p class="login-link">
                  已有账号？<a href="#" @click.prevent="router.push('/login')">立即登录</a>
                </p>
              </form>
          </div>
      </main>

      <!-- Footer -->
      <footer class="site-footer">
        <div class="footer-container">
          <p class="footer-copy">&copy; 2026 KaneBlog</p>
          <p class="footer-powered">Powered by Vue &amp; Spring Boot</p>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.register-page { min-height: 100svh; background: #000; }
.page-container { max-width: 960px; margin: 0 auto; padding: 0 20px; }
:deep(.register-lamp > .relative.z-50) { padding-top: 60px; padding-bottom: 20px; }
.register-title { font-size: 64px; }
.register-subtitle { font-size: 24px; color: rgb(255 255 255 / 0.5); margin: 0; }

:deep(.nav-btn) { color: #000 !important; background: rgb(255 60 60) !important; border-color: rgb(255 60 60) !important; padding: 4px 18px !important; border-radius: 999px !important; font-size: 14px !important; }
:deep(.nav-btn .bg-primary) { background: #000 !important; }
:deep(.nav-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }

.register-main { flex: 1; display: flex; align-items: center; padding: 80px 0; }
.register-form { max-width: 100%; margin: 0 auto; }
.form-group { margin-bottom: 20px; }
.form-label { display: block; font-size: 14px; color: rgb(255 255 255 / 0.6); margin-bottom: 6px; }
.form-input { width: 100%; padding: 12px 16px; border-radius: 10px; border: 1px solid rgba(255 255 255 / 0.1); background: rgba(255 255 255 / 0.04); color: rgb(255 255 255 / 0.9); font-size: 15px; outline: none; transition: border-color 0.25s; box-sizing: border-box; }
.form-input:focus { border-color: rgba(255 60 60 / 0.5); }
.form-input::placeholder { color: rgb(255 255 255 / 0.2); }
.neon-input-wrap .form-input { border-color: transparent; background: #0d0d0d; border-radius: 8px; }
.neon-input-wrap .form-input:focus { border-color: rgba(255 60 60 / 0.5); }
.register-submit-btn { width: 100%; margin-top: 8px; }
:deep(.register-submit-btn) { color: #000 !important; background: rgb(255 60 60) !important; border: none !important; padding: 10px 18px !important; border-radius: 10px !important; font-size: 15px !important; width: 100% !important; }
:deep(.register-submit-btn .bg-primary) { background: #000 !important; }
:deep(.register-submit-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }
.login-link { text-align: center; font-size: 14px; color: rgb(255 255 255 / 0.4); margin-top: 20px; }
.login-link a { color: rgb(255 60 60 / 0.8); text-decoration: none; cursor: pointer; }
.login-link a:hover { color: rgb(255 60 60); }

.site-footer { border-top: 1px solid rgba(255 255 255 / 0.06); background: #000; padding: 32px 0; }
.footer-container { max-width: 860px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; }
.footer-copy { font-size: 14px; color: rgb(156 163 175); margin: 0; }
.footer-powered { font-size: 13px; color: rgb(107 114 128); margin: 0; }
.register-card { border: 1px solid rgba(255 60 60 / 0.3); border-radius: 16px; background: rgba(255 255 255 / 0.02); backdrop-filter: blur(8px); padding: 48px; max-width: 600px; width: 100%; margin: 0 auto; box-sizing: border-box; }
</style>

<style>
#app { width: 100% !important; max-width: none !important; background: #000 !important; border-inline: none !important; }
</style>
