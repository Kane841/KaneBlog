<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from '@/components/ui/toast'
import AdminDialog from '@/components/admin/AdminDialog.vue'
import { adminApi, type TagItem } from '@/api'

const tags = ref<TagItem[]>([])
const loading = ref(false)
const loadError = ref('')

async function fetchTags() {
  loading.value = true
  loadError.value = ''
  try {
    tags.value = await adminApi.tags()
  } catch {
    loadError.value = '标签列表加载失败'
  } finally {
    loading.value = false
  }
}

onMounted(fetchTags)

const showCreate = ref(false)
const formName = ref('')

function openCreate() {
  formName.value = ''
  showCreate.value = true
}

async function submitCreate() {
  const name = formName.value.trim()
  if (!name) {
    toast.error('请输入标签名称')
    return
  }
  if (tags.value.some((t) => t.name === name)) {
    toast.error('标签已存在')
    return
  }
  try {
    await adminApi.createTag(name)
    toast.success('标签已创建')
    showCreate.value = false
    fetchTags()
  } catch {
    // http 层已 toast
  }
}

const deleteTarget = ref<TagItem | null>(null)
const showDelete = computed({
  get: () => deleteTarget.value !== null,
  set: (v) => {
    if (!v) deleteTarget.value = null
  },
})

async function confirmDelete() {
  if (!deleteTarget.value) return
  try {
    await adminApi.removeTag(deleteTarget.value.id)
    toast.success('标签已删除')
    deleteTarget.value = null
    fetchTags()
  } catch {
    // http 层已 toast
  }
}
</script>

<template>
  <div>
    <h2 class="adm-page-title">标签管理</h2>

    <div class="toolbar">
      <button class="adm-btn adm-btn-primary" @click="openCreate">+ 新建标签</button>
    </div>

    <div class="adm-panel">
      <p v-if="loading" class="adm-loading">加载中...</p>
      <p v-else-if="loadError" class="adm-error">
        {{ loadError }}
        <button class="adm-btn adm-btn-sm" @click="fetchTags">重试</button>
      </p>
      <table v-else-if="tags.length" class="adm-table">
        <thead>
          <tr>
            <th>标签名称</th>
            <th style="width: 100px">文章数</th>
            <th style="width: 90px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in tags" :key="t.id">
            <td><span class="adm-badge adm-badge-category">{{ t.name }}</span></td>
            <td>{{ t.articleCount }}</td>
            <td>
              <button class="adm-btn adm-btn-sm adm-btn-danger" @click="deleteTarget = t">删除</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="adm-empty">暂无标签，点击右上角新建</div>
    </div>

    <AdminDialog v-model="showCreate" title="新建标签">
      <div class="adm-form-row">
        <label class="adm-form-label">标签名称</label>
        <input v-model="formName" class="adm-input" placeholder="如：Vue" maxlength="20" @keyup.enter="submitCreate" />
      </div>
      <template #footer>
        <button class="adm-btn" @click="showCreate = false">取消</button>
        <button class="adm-btn adm-btn-primary" @click="submitCreate">创建</button>
      </template>
    </AdminDialog>

    <AdminDialog v-model="showDelete" title="删除标签">
      <p class="delete-tip">
        确定删除标签「{{ deleteTarget?.name }}」吗？<br />
        删除后 {{ deleteTarget?.articleCount }} 篇文章与该标签的关联将自动解除。
      </p>
      <template #footer>
        <button class="adm-btn" @click="showDelete = false">取消</button>
        <button class="adm-btn adm-btn-danger" @click="confirmDelete">确认删除</button>
      </template>
    </AdminDialog>
  </div>
</template>

<style scoped>
.toolbar { display: flex; justify-content: flex-end; margin-bottom: 16px; }
.delete-tip { margin: 0; font-size: 14px; color: rgb(255 255 255 / 0.7); line-height: 1.7; }
.adm-loading, .adm-error { padding: 48px 0; text-align: center; color: rgb(255 255 255 / 0.35); font-size: 14px; }
.adm-error { color: rgb(255 120 120); }
</style>
