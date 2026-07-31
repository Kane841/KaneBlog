<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { useAuth } from '@/composables/useAuth'

const route = useRoute()
const router = useRouter()
const { user } = useAuth()

/** 左侧导航菜单 */
const menus = [
  { name: 'admin-dashboard', path: '/admin/dashboard', label: '仪表盘', icon: 'M3 3v18h18 M18 17V9 M13 17V5 M8 17v-3' },
  { name: 'admin-articles', path: '/admin/articles', label: '文章管理', icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z' },
  { name: 'admin-categories', path: '/admin/categories', label: '分类管理', icon: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z' },
  { name: 'admin-tags', path: '/admin/tags', label: '标签管理', icon: 'M12 2H2v10l9.29 9.29a1 1 0 0 0 1.42 0l8.58-8.58a1 1 0 0 0 0-1.42z M7 7h.01' },
  { name: 'admin-friends', path: '/admin/friends', label: '友链审核', icon: 'M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71 M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71' },
  { name: 'admin-users', path: '/admin/users', label: '访客管理', icon: 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75' },
]

function isActive(name: string) {
  return route.name === name
}
</script>

<template>
  <div class="admin-shell">
    <!-- 顶部导航栏 -->
    <header class="admin-topbar">
      <button class="admin-logo" @click="router.push('/')">
        <span class="admin-logo-accent">Kane</span>Blog
        <span class="admin-logo-sub">管理后台</span>
      </button>
      <div v-if="user" class="admin-topbar-user">
        <span class="admin-topbar-name">{{ user.name }}</span>
        <Avatar class="size-9">
          <AvatarImage :src="user.avatar" alt="avatar" />
          <AvatarFallback>{{ user.name.charAt(0).toUpperCase() }}</AvatarFallback>
        </Avatar>
      </div>
    </header>

    <div class="admin-main">
      <!-- 左侧边栏 -->
      <aside class="admin-sidebar">
        <nav class="admin-nav">
          <button
            v-for="m in menus"
            :key="m.name"
            :class="isActive(m.name) ? 'admin-nav-item active' : 'admin-nav-item'"
            @click="router.push(m.path)"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="admin-nav-icon"><path :d="m.icon" /></svg>
            {{ m.label }}
          </button>
        </nav>
        <div class="admin-nav-divider" />
        <button
          :class="isActive('admin-settings') ? 'admin-nav-item active' : 'admin-nav-item'"
          @click="router.push('/admin/settings')"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="admin-nav-icon"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
          个人设置
        </button>
      </aside>

      <!-- 右侧内容区 -->
      <main class="admin-content neon-scroll-area">
        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-shell { display: flex; flex-direction: column; height: 100vh; background: #000; color: rgb(255 255 255 / 0.85); }

.admin-topbar {
  display: flex; align-items: center; justify-content: space-between;
  height: 56px; padding: 0 20px; flex-shrink: 0;
  background: #0b0b0b; border-bottom: 1px solid rgba(255 60 60 / 0.15);
}
.admin-logo { display: flex; align-items: baseline; gap: 8px; background: none; border: none; cursor: pointer; color: #fff; font-size: 18px; font-weight: 700; letter-spacing: 0.5px; }
.admin-logo-accent { color: rgb(255 60 60); }
.admin-logo-sub { font-size: 12px; font-weight: 400; color: rgb(255 255 255 / 0.4); }
.admin-logo:hover .admin-logo-accent { text-shadow: 0 0 12px rgba(255 60 60 / 0.6); }
.admin-topbar-user { display: flex; align-items: center; gap: 10px; }
.admin-topbar-name { font-size: 14px; color: rgb(255 255 255 / 0.7); }

.admin-main { display: flex; flex: 1; min-height: 0; }

.admin-sidebar {
  width: 190px; flex-shrink: 0; display: flex; flex-direction: column;
  padding: 16px 10px; background: #0d0d0d; border-right: 1px solid rgba(255 255 255 / 0.06);
}
.admin-nav { display: flex; flex-direction: column; gap: 4px; }
.admin-nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; border: none; border-radius: 8px; background: none;
  color: rgb(255 255 255 / 0.6); font-size: 14px; text-align: left; cursor: pointer;
  border-left: 3px solid transparent; transition: all 0.2s;
}
.admin-nav-item:hover { color: rgb(255 255 255 / 0.9); background: rgba(255 255 255 / 0.04); }
.admin-nav-item.active {
  color: rgb(255 60 60); background: rgba(255 60 60 / 0.08);
  border-left-color: rgb(255 60 60);
}
.admin-nav-icon { width: 17px; height: 17px; flex-shrink: 0; }
.admin-nav-divider { margin: 12px 6px; border-top: 1px solid rgba(255 255 255 / 0.08); }

.admin-content { flex: 1; min-width: 0; overflow-y: auto; padding: 24px 28px; }
</style>

<!-- 管理后台共享样式（非 scoped，仅 /admin 下页面使用，统一 adm- 前缀避免污染前台） -->
<style>
/* 页头 */
.adm-page-title { margin: 0 0 20px; font-size: 20px; font-weight: 600; color: #fff; }

/* 按钮 */
.adm-btn {
  padding: 7px 16px; border-radius: 8px; font-size: 13px; cursor: pointer;
  background: rgba(255 255 255 / 0.05); color: rgb(255 255 255 / 0.75);
  border: 1px solid rgba(255 255 255 / 0.14); transition: all 0.2s; white-space: nowrap;
}
.adm-btn:hover { border-color: rgba(255 255 255 / 0.35); color: #fff; }
.adm-btn-primary {
  background: linear-gradient(135deg, rgb(255 60 60), rgb(255 10 84)); color: #fff; border: none;
}
.adm-btn-primary:hover { box-shadow: 0 0 14px rgba(255 60 60 / 0.5); color: #fff; }
.adm-btn-danger { color: rgb(255 90 90); border-color: rgba(255 60 60 / 0.4); background: rgba(255 60 60 / 0.06); }
.adm-btn-danger:hover { background: rgb(255 60 60); border-color: rgb(255 60 60); color: #000; }
.adm-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.adm-btn-sm { padding: 4px 12px; font-size: 12px; border-radius: 6px; }

/* 输入框 */
.adm-input, .adm-select, .adm-textarea {
  padding: 8px 12px; border-radius: 8px; font-size: 13px;
  background: #111; color: rgb(255 255 255 / 0.85);
  border: 1px solid rgba(255 255 255 / 0.12); outline: none; transition: border-color 0.2s;
}
.adm-input:focus, .adm-select:focus, .adm-textarea:focus { border-color: rgba(255 60 60 / 0.6); }
.adm-input::placeholder, .adm-textarea::placeholder { color: rgb(255 255 255 / 0.3); }
.adm-select option { background: #111; }
.adm-textarea { resize: vertical; min-height: 72px; font-family: inherit; }

/* 表格 */
.adm-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.adm-table th {
  padding: 10px 14px; text-align: left; font-weight: 500;
  color: rgb(255 255 255 / 0.45); border-bottom: 1px solid rgba(255 60 60 / 0.2);
}
.adm-table td { padding: 12px 14px; color: rgb(255 255 255 / 0.8); border-bottom: 1px solid rgba(255 255 255 / 0.06); }
.adm-table tbody tr { transition: background 0.15s; }
.adm-table tbody tr:hover { background: rgba(255 60 60 / 0.04); }

/* 状态徽标 */
.adm-badge { display: inline-block; padding: 2px 10px; border-radius: 999px; font-size: 12px; line-height: 18px; }
.adm-badge-published { color: rgb(120 220 150); border: 1px solid rgba(120 220 150 / 0.4); background: rgba(120 220 150 / 0.08); }
.adm-badge-draft { color: rgb(255 255 255 / 0.5); border: 1px solid rgba(255 255 255 / 0.2); background: rgba(255 255 255 / 0.04); }
.adm-badge-category { color: rgb(255 120 120); border: 1px solid rgba(255 60 60 / 0.35); background: rgba(255 60 60 / 0.08); }

/* 卡片容器（表格外框 / 表单区块） */
.adm-panel { background: #0d0d0d; border: 1px solid rgba(255 255 255 / 0.07); border-radius: 12px; padding: 18px 20px; }

/* 空态 */
.adm-empty { padding: 48px 0; text-align: center; color: rgb(255 255 255 / 0.35); font-size: 14px; }
.adm-loading, .adm-error { padding: 48px 0; text-align: center; font-size: 14px; color: rgb(255 255 255 / 0.35); }
.adm-error { color: rgb(255 120 120); }

/* 分页 */
.adm-pagination { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 20px; }
.adm-page-info { font-size: 13px; color: rgb(255 255 255 / 0.45); margin: 0 8px; }

/* 表单行 */
.adm-form-row { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
.adm-form-label { font-size: 13px; color: rgb(255 255 255 / 0.55); }
</style>
