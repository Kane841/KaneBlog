<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from '@/components/ui/toast'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { adminApi, type FriendApplication } from '@/api'

const applications = ref<FriendApplication[]>([])
const loading = ref(false)
const loadError = ref('')
const statusFilter = ref<'pending' | 'all'>('pending')
const reviewingId = ref<number | null>(null)

async function fetchApplications() {
  loading.value = true
  loadError.value = ''
  try {
    applications.value = await adminApi.friendApplications(statusFilter.value)
  } catch {
    loadError.value = '友链申请加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(fetchApplications)

const emptyText = computed(() =>
  statusFilter.value === 'pending' ? '暂无待审核的友链申请' : '暂无友链申请记录',
)

async function review(app: FriendApplication, action: 'approve' | 'reject') {
  reviewingId.value = app.id
  try {
    await adminApi.reviewFriendApplication(app.id, action)
    toast.success(action === 'approve' ? '已通过，友链已展示' : '已拒绝该申请')
    fetchApplications()
  } catch {
    // http 层已 toast
  } finally {
    reviewingId.value = null
  }
}

function onFilterChange() {
  fetchApplications()
}
</script>

<template>
  <div>
    <h2 class="adm-page-title">友链审核</h2>

    <div class="toolbar">
      <select v-model="statusFilter" class="adm-select" @change="onFilterChange">
        <option value="pending">待审核</option>
        <option value="all">全部记录</option>
      </select>
    </div>

    <div class="adm-panel">
      <p v-if="loading" class="adm-loading">加载中...</p>
      <p v-else-if="loadError" class="adm-error">
        {{ loadError }}
        <button class="adm-btn adm-btn-sm" @click="fetchApplications">重试</button>
      </p>
      <p v-else-if="!applications.length" class="adm-empty">{{ emptyText }}</p>

      <div v-else class="friend-app-list">
        <div v-for="app in applications" :key="app.id" class="friend-app-item">
          <Avatar class="size-12 flex-shrink-0">
            <AvatarImage :src="app.avatar" :alt="app.name" />
            <AvatarFallback>{{ app.name.charAt(0) }}</AvatarFallback>
          </Avatar>
          <div class="friend-app-body">
            <div class="friend-app-head">
              <span class="friend-app-name">{{ app.name }}</span>
              <span
                class="adm-badge"
                :class="{
                  'adm-badge-published': app.status === 'approved',
                  'adm-badge-draft': app.status === 'pending',
                  'adm-badge-danger': app.status === 'rejected',
                }"
              >
                {{ app.status === 'pending' ? '待审核' : app.status === 'approved' ? '已通过' : '已拒绝' }}
              </span>
            </div>
            <a :href="app.url" target="_blank" rel="noopener noreferrer" class="friend-app-url">{{ app.url }}</a>
            <p class="friend-app-message">{{ app.message }}</p>
            <span class="friend-app-time">{{ app.createdAt }}</span>
          </div>
          <div v-if="app.status === 'pending'" class="friend-app-actions">
            <button
              class="adm-btn adm-btn-primary adm-btn-sm"
              :disabled="reviewingId === app.id"
              @click="review(app, 'approve')"
            >
              通过
            </button>
            <button
              class="adm-btn adm-btn-danger adm-btn-sm"
              :disabled="reviewingId === app.id"
              @click="review(app, 'reject')"
            >
              拒绝
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.toolbar {
  margin-bottom: 14px;
}

.friend-app-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.friend-app-item {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255 255 255 / 0.06);
}

.friend-app-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.friend-app-body {
  flex: 1;
  min-width: 0;
}

.friend-app-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.friend-app-name {
  font-size: 15px;
  font-weight: 600;
  color: rgb(255 255 255 / 0.9);
}

.friend-app-url {
  display: block;
  font-size: 13px;
  color: rgb(255 120 120);
  text-decoration: none;
  margin-bottom: 6px;
  word-break: break-all;
}

.friend-app-url:hover {
  text-decoration: underline;
}

.friend-app-message {
  margin: 0 0 6px;
  font-size: 13px;
  color: rgb(255 255 255 / 0.65);
  line-height: 1.6;
}

.friend-app-time {
  font-size: 12px;
  color: rgb(255 255 255 / 0.3);
}

.friend-app-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex-shrink: 0;
}

.adm-badge-danger {
  color: rgb(255 120 120);
  border: 1px solid rgba(255 60 60 / 0.4);
  background: rgba(255 60 60 / 0.08);
}
</style>
