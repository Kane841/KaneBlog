<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from '@/components/ui/toast'
import AdminDialog from '@/components/admin/AdminDialog.vue'
import { adminApi, type AdminArticle } from '@/api'

const router = useRouter()

const articles = ref<AdminArticle[]>([])
const total = ref(0)
const loading = ref(false)
const loadError = ref('')

const statusFilter = ref('all')
const categoryFilter = ref('all')
const keyword = ref('')
const categories = ref<string[]>([])

const PAGE_SIZE = 6
const page = ref(1)
const totalPages = computed(() => Math.max(1, Math.ceil(total.value / PAGE_SIZE)))
const paged = computed(() => articles.value)

async function fetchArticles() {
  loading.value = true
  loadError.value = ''
  try {
    const res = await adminApi.articles(page.value, PAGE_SIZE, {
      status: statusFilter.value !== 'all' ? statusFilter.value : undefined,
      category: categoryFilter.value !== 'all' ? categoryFilter.value : undefined,
      keyword: keyword.value.trim() || undefined,
    })
    articles.value = res.list
    total.value = res.total
  } catch {
    loadError.value = '文章列表加载失败'
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  try {
    const list = await adminApi.categories()
    categories.value = list.map((c) => c.name)
  } catch {
    categories.value = ['前端', '后端', '随笔']
  }
}

onMounted(() => {
  loadCategories()
  fetchArticles()
})

watch(page, fetchArticles)
watch([statusFilter, categoryFilter, keyword], () => {
  page.value = 1
  fetchArticles()
})

function editArticle(a: AdminArticle) {
  router.push(`/admin/editor/${a.id}`)
}

function createArticle() {
  router.push('/admin/editor')
}

async function togglePin(a: AdminArticle) {
  try {
    const res = await adminApi.togglePin(a.id)
    a.pinned = res.pinned
    toast.success(a.pinned ? '已置顶' : '已取消置顶')
  } catch {
    // http 层已 toast
  }
}

async function togglePublish(a: AdminArticle) {
  try {
    const res = await adminApi.togglePublish(a.id)
    a.status = res.status as 'draft' | 'published'
    toast.success(a.status === 'published' ? '已发布' : '已下架为草稿')
  } catch {
    // http 层已 toast
  }
}

const deleteTarget = ref<AdminArticle | null>(null)
const showDelete = computed({
  get: () => deleteTarget.value !== null,
  set: (v) => {
    if (!v) deleteTarget.value = null
  },
})

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await adminApi.removeArticle(deleteTarget.value.id)
    toast.success('文章已删除')
    deleteTarget.value = null
    fetchArticles()
  } catch {
    // http 层已 toast
  }
}
</script>

<template>
  <div>
    <h2 class="adm-page-title">文章管理</h2>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <select v-model="statusFilter" class="adm-select">
        <option value="all">全部状态</option>
        <option value="published">已发布</option>
        <option value="draft">草稿</option>
      </select>
      <select v-model="categoryFilter" class="adm-select">
        <option value="all">全部分类</option>
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
      <input v-model="keyword" class="adm-input search-input" placeholder="搜索标题..." />
      <button class="adm-btn adm-btn-primary" @click="createArticle">+ 新建文章</button>
    </div>

    <div class="adm-panel">
      <p v-if="loading" class="adm-loading">加载中...</p>
      <p v-else-if="loadError" class="adm-error">
        {{ loadError }}
        <button class="adm-btn adm-btn-sm" @click="fetchArticles">重试</button>
      </p>
      <table v-else-if="paged.length" class="adm-table">
        <thead>
          <tr>
            <th>标题</th>
            <th style="width: 80px">分类</th>
            <th style="width: 80px">状态</th>
            <th style="width: 60px">置顶</th>
            <th style="width: 80px">阅读</th>
            <th style="width: 110px">发布日期</th>
            <th style="width: 220px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="a in paged" :key="a.id">
            <td class="title-cell">{{ a.title }}</td>
            <td><span class="adm-badge adm-badge-category">{{ a.category }}</span></td>
            <td>
              <span :class="a.status === 'published' ? 'adm-badge adm-badge-published' : 'adm-badge adm-badge-draft'">
                {{ a.status === 'published' ? '已发布' : '草稿' }}
              </span>
            </td>
            <td>{{ a.pinned ? '是' : '—' }}</td>
            <td>{{ a.views }}</td>
            <td class="dim-cell">{{ a.publishedAt || '—' }}</td>
            <td>
              <div class="row-actions">
                <button class="adm-btn adm-btn-sm" @click="editArticle(a)">编辑</button>
                <button class="adm-btn adm-btn-sm" @click="togglePin(a)">{{ a.pinned ? '取消置顶' : '置顶' }}</button>
                <button class="adm-btn adm-btn-sm" @click="togglePublish(a)">{{ a.status === 'published' ? '下架' : '发布' }}</button>
                <button class="adm-btn adm-btn-sm adm-btn-danger" @click="deleteTarget = a">删除</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="adm-empty">没有符合条件的文章</div>
    </div>

    <div v-if="!loading && !loadError && totalPages > 1" class="pagination">
      <button class="adm-btn adm-btn-sm" :disabled="page === 1" @click="page--">上一页</button>
      <span class="page-info">{{ page }} / {{ totalPages }}</span>
      <button class="adm-btn adm-btn-sm" :disabled="page === totalPages" @click="page++">下一页</button>
    </div>

    <AdminDialog v-model="showDelete" title="删除文章">
      <p class="delete-tip">确定删除「{{ deleteTarget?.title }}」吗？此操作不可撤销。</p>
      <template #footer>
        <button class="adm-btn" @click="showDelete = false">取消</button>
        <button class="adm-btn adm-btn-danger" @click="confirmDelete">确认删除</button>
      </template>
    </AdminDialog>
  </div>
</template>

<style scoped>
.filter-bar { display: flex; gap: 10px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; }
.search-input { flex: 1; min-width: 160px; max-width: 280px; }
.title-cell { font-weight: 600; color: #fff; max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dim-cell { color: rgb(255 255 255 / 0.5); }
.row-actions { display: flex; gap: 4px; flex-wrap: wrap; }
.delete-tip { margin: 0; font-size: 14px; color: rgb(255 255 255 / 0.7); line-height: 1.7; }
.pagination { display: flex; align-items: center; justify-content: center; gap: 12px; margin-top: 16px; }
.page-info { font-size: 13px; color: rgb(255 255 255 / 0.5); }
.adm-loading, .adm-error { padding: 48px 0; text-align: center; color: rgb(255 255 255 / 0.35); font-size: 14px; }
.adm-error { color: rgb(255 120 120); }
</style>
