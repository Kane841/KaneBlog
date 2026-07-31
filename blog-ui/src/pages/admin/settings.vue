<script setup lang="ts">
import { ref, watch } from 'vue'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/composables/useAuth'
import { toast } from '@/components/ui/toast'
import { adminApi, userApi } from '@/api'

const { user, updateUser } = useAuth()

// ===== 个人资料 =====
const profileName = ref(user.value?.name ?? '')
const profileEmail = ref(user.value?.email ?? '')
const profileBio = ref('')

// 登录态变化时同步表单（如刚恢复登录态）
watch(user, (u) => {
  if (u) {
    profileName.value = u.name
    profileEmail.value = u.email
  }
})

async function saveProfile() {
  const name = profileName.value.trim()
  const email = profileEmail.value.trim()
  if (!name || !email) {
    toast.error('用户名和邮箱不能为空')
    return
  }
  try {
    await adminApi.updateProfile({ name, email, bio: profileBio.value })
    updateUser({ name, email })
    toast.success('个人资料已保存')
  } catch {
    // http 层已 toast
  }
}

// ===== 修改密码 =====
const oldPwd = ref('')
const newPwd = ref('')
const confirmPwd = ref('')

async function savePassword() {
  if (!oldPwd.value || !newPwd.value || !confirmPwd.value) {
    toast.error('请填写完整的密码信息')
    return
  }
  if (newPwd.value.length < 6) {
    toast.error('新密码至少 6 位')
    return
  }
  if (newPwd.value !== confirmPwd.value) {
    toast.error('两次输入的新密码不一致')
    return
  }
  try {
    await userApi.updatePassword(oldPwd.value, newPwd.value)
    toast.success('密码已修改，下次登录请使用新密码')
    oldPwd.value = ''
    newPwd.value = ''
    confirmPwd.value = ''
  } catch {
    // http 层已 toast
  }
}
</script>

<template>
  <div class="settings-page">
    <h2 class="adm-page-title">个人设置</h2>

    <!-- 个人资料 -->
    <div class="adm-panel settings-panel">
      <h3 class="panel-title">个人资料</h3>
      <div class="avatar-row">
        <Avatar v-if="user" class="size-16">
          <AvatarImage :src="user.avatar" alt="avatar" />
          <AvatarFallback>{{ user.name.charAt(0).toUpperCase() }}</AvatarFallback>
        </Avatar>
        <span class="avatar-tip">头像修改请前往前台「个人页」操作</span>
      </div>
      <div class="adm-form-row">
        <label class="adm-form-label">用户名</label>
        <input v-model="profileName" class="adm-input" maxlength="20" />
      </div>
      <div class="adm-form-row">
        <label class="adm-form-label">邮箱</label>
        <input v-model="profileEmail" class="adm-input" type="email" />
      </div>
      <div class="adm-form-row">
        <label class="adm-form-label">个人简介</label>
        <textarea v-model="profileBio" class="adm-textarea" placeholder="一句话介绍自己" maxlength="200" />
      </div>
      <button class="adm-btn adm-btn-primary" @click="saveProfile">保存修改</button>
    </div>

    <!-- 修改密码 -->
    <div class="adm-panel settings-panel">
      <h3 class="panel-title">修改密码</h3>
      <div class="adm-form-row">
        <label class="adm-form-label">当前密码</label>
        <input v-model="oldPwd" class="adm-input" type="password" autocomplete="current-password" />
      </div>
      <div class="adm-form-row">
        <label class="adm-form-label">新密码</label>
        <input v-model="newPwd" class="adm-input" type="password" autocomplete="new-password" />
      </div>
      <div class="adm-form-row">
        <label class="adm-form-label">确认新密码</label>
        <input v-model="confirmPwd" class="adm-input" type="password" autocomplete="new-password" />
      </div>
      <button class="adm-btn adm-btn-primary" @click="savePassword">修改密码</button>
    </div>
  </div>
</template>

<style scoped>
.settings-page { max-width: 520px; }
.settings-panel { margin-bottom: 20px; }
.panel-title { margin: 0 0 16px; font-size: 15px; font-weight: 600; color: #fff; }
.avatar-row { display: flex; align-items: center; gap: 14px; margin-bottom: 16px; }
.avatar-tip { font-size: 12px; color: rgb(255 255 255 / 0.35); }
</style>
