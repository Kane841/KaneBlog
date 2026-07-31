<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from '@/components/ui/toast'
import { adminApi, type AdminUser } from '@/api'

const users = ref<AdminUser[]>([])
const loading = ref(false)
const loadError = ref('')

async function fetchUsers() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await adminApi.users(1, 50)
    users.value = res.list
  } catch {
    loadError.value = '访客列表加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(fetchUsers)

async function promote(u: AdminUser) {
  try {
    await adminApi.promoteUser(u.id)
    toast.info(`晋升功能为预留能力，v1 暂未开放（${u.username}）`)
  } catch {
    toast.info(`晋升功能为预留能力，v1 暂未开放（${u.username}）`)
  }
}
</script>

<template>
  <div>
    <h2 class="adm-page-title">访客管理</h2>

    <div class="adm-panel">
      <p v-if="loading" class="adm-loading">加载中...</p>
      <p v-else-if="loadError" class="adm-error">
        {{ loadError }}
        <button class="adm-btn adm-btn-sm" @click="fetchUsers">重试</button>
      </p>
      <table v-else-if="users.length" class="adm-table">
        <thead>
          <tr>
            <th>用户名</th>
            <th>邮箱</th>
            <th>注册时间</th>
            <th>最后活跃</th>
            <th>互动概览</th>
            <th style="width: 90px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="u in users" :key="u.id">
            <td class="name-cell">{{ u.username }}</td>
            <td class="dim-cell">{{ u.email }}</td>
            <td class="dim-cell">{{ u.createdAt }}</td>
            <td class="dim-cell">{{ u.lastActiveAt }}</td>
            <td>评论 {{ u.commentCount }} · 收藏 {{ u.bookmarkCount }}</td>
            <td>
              <button class="adm-btn adm-btn-sm" @click="promote(u)">晋升</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="adm-empty">暂无注册访客</div>
    </div>
  </div>
</template>

<style scoped>
.name-cell { font-weight: 600; color: #fff; }
.dim-cell { color: rgb(255 255 255 / 0.5); }
.adm-loading, .adm-error { padding: 48px 0; text-align: center; color: rgb(255 255 255 / 0.35); font-size: 14px; }
.adm-error { color: rgb(255 120 120); }
</style>
