<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { adminApi, type DashboardStats } from '@/api'

const router = useRouter()

const stats = ref<DashboardStats | null>(null)
const loading = ref(false)
const loadError = ref('')

async function fetchDashboard() {
  loading.value = true
  loadError.value = ''
  try {
    stats.value = await adminApi.dashboard()
  } catch {
    loadError.value = '仪表盘数据加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(fetchDashboard)

function go(path: string) {
  router.push(path)
}
</script>

<template>
  <div>
    <h2 class="adm-page-title">仪表盘</h2>

    <p v-if="loading" class="adm-loading">加载中...</p>
    <p v-else-if="loadError" class="adm-error">
      {{ loadError }}
      <button class="adm-btn adm-btn-sm" @click="fetchDashboard">重试</button>
    </p>

    <template v-else-if="stats">
      <div class="dash-grid">
        <div class="dash-card">
          <span class="dash-label">文章总数</span>
          <span class="dash-value">{{ stats.articleTotal }}</span>
          <span class="dash-sub">已发布 {{ stats.publishedTotal }} · 草稿 {{ stats.draftTotal }}</span>
        </div>
        <div class="dash-card">
          <span class="dash-label">总阅读量</span>
          <span class="dash-value">{{ stats.totalViews }}</span>
        </div>
        <div class="dash-card">
          <span class="dash-label">分类 / 标签</span>
          <span class="dash-value">{{ stats.categoryTotal }} / {{ stats.tagTotal }}</span>
        </div>
        <div class="dash-card">
          <span class="dash-label">访客 / 友链</span>
          <span class="dash-value">{{ stats.userTotal }} / {{ stats.friendTotal }}</span>
        </div>
        <div class="dash-card dash-card-highlight" @click="go('/admin/friends')">
          <span class="dash-label">待审核友链</span>
          <span class="dash-value">{{ stats.pendingFriendApplications }}</span>
          <span class="dash-sub dash-link">前往审核 →</span>
        </div>
      </div>

      <div class="dash-actions">
        <button class="adm-btn adm-btn-primary" @click="go('/admin/editor')">+ 新建文章</button>
        <button class="adm-btn" @click="go('/admin/articles')">文章管理</button>
        <button class="adm-btn" @click="go('/admin/friends')">友链审核</button>
      </div>

      <div class="adm-panel dash-recent">
        <h3 class="dash-section-title">最近文章</h3>
        <table v-if="stats.recentArticles.length" class="adm-table">
          <thead>
            <tr>
              <th>标题</th>
              <th>分类</th>
              <th>状态</th>
              <th>发布时间</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in stats.recentArticles" :key="a.id">
              <td>{{ a.title }}</td>
              <td><span class="adm-badge adm-badge-category">{{ a.category }}</span></td>
              <td>
                <span :class="a.status === 'published' ? 'adm-badge adm-badge-published' : 'adm-badge adm-badge-draft'">
                  {{ a.status === 'published' ? '已发布' : '草稿' }}
                </span>
              </td>
              <td>{{ a.publishedAt || '—' }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="adm-empty">暂无文章</p>
      </div>
    </template>
  </div>
</template>

<style scoped>
.dash-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 14px;
  margin-bottom: 20px;
}

.dash-card {
  padding: 18px 20px;
  border-radius: 12px;
  background: #0d0d0d;
  border: 1px solid rgba(255 255 255 / 0.07);
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dash-card-highlight {
  cursor: pointer;
  border-color: rgba(255 60 60 / 0.25);
  transition: all 0.2s;
}

.dash-card-highlight:hover {
  border-color: rgba(255 60 60 / 0.5);
  background: rgba(255 60 60 / 0.04);
}

.dash-label {
  font-size: 12px;
  color: rgb(255 255 255 / 0.45);
}

.dash-value {
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  line-height: 1.1;
}

.dash-sub {
  font-size: 12px;
  color: rgb(255 255 255 / 0.35);
}

.dash-link {
  color: rgb(255 120 120);
}

.dash-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
}

.dash-section-title {
  margin: 0 0 14px;
  font-size: 15px;
  font-weight: 600;
  color: rgb(255 255 255 / 0.85);
}

.dash-recent {
  margin-top: 4px;
}
</style>
