<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { FlickeringGrid } from '@/components/ui/flickering-grid'
import { Text3d } from '@/components/ui/text-3d'

const route = useRoute()
const router = useRouter()

function goHome() {
  router.push('/')
}

function goBack() {
  // 直接输入网址进来时没有上一页，兜底回首页
  if (window.history.length > 1) router.back()
  else router.push('/')
}
</script>

<template>
  <div class="nf-page">
    <!-- 红色闪烁网格铺底，呼应全站红黑主题 -->
    <FlickeringGrid class="nf-grid" color="#ff3c3c" :square-size="4" :grid-gap="6" :flicker-chance="0.25" :max-opacity="0.18" />

    <div class="nf-content">
      <!-- 与首页 KaneBlog 同款 3D 立体字 -->
      <Text3d tag="h1" text="404" text-color="#000" stroke-color="#fff" shadow-color="#dc2626" :stroke-size="5" :shadow1-size="5" :shadow2-size="10" :animate="false" hoverable class="nf-title" />
      <p class="nf-subtitle">页面走丢了</p>
      <p class="nf-desc">
        <code class="nf-path">{{ route.fullPath }}</code> 不存在或已被移除
      </p>
      <div class="nf-actions">
        <button class="nf-btn primary" @click="goHome">返回首页</button>
        <button class="nf-btn" @click="goBack">返回上一页</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 全局 #app 有 text-align: center 遗留，这里居中正好合意，但显式声明避免依赖遗留样式 */
.nf-page { position: relative; min-height: 100vh; background: #000; overflow: hidden; text-align: center; }
.nf-grid { position: absolute; inset: 0; }

.nf-content {
  position: relative; z-index: 1;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  min-height: 100vh; gap: 14px; padding: 0 24px;
}
.nf-title { font-size: 140px; font-weight: 700; margin: 0; }
.nf-subtitle { margin: 18px 0 0; font-size: 26px; font-weight: 600; color: #fff; letter-spacing: 2px; }
.nf-desc { margin: 0; font-size: 14px; color: rgb(255 255 255 / 0.45); }
.nf-path {
  padding: 2px 8px; border-radius: 6px;
  background: rgba(255 60 60 / 0.1); border: 1px solid rgba(255 60 60 / 0.25);
  color: rgb(255 120 120); font-size: 13px; word-break: break-all;
}

.nf-actions { display: flex; gap: 14px; margin-top: 22px; }
.nf-btn {
  padding: 9px 30px; border-radius: 999px; font-size: 14px; cursor: pointer;
  background: rgba(10 10 10 / 0.9); color: rgb(255 255 255 / 0.75);
  border: 1px solid rgba(255 60 60 / 0.5); transition: all 0.25s;
}
.nf-btn:hover { border-color: rgb(255 60 60); color: #fff; box-shadow: 0 0 14px rgba(255 60 60 / 0.35); }
.nf-btn.primary {
  background: linear-gradient(135deg, rgb(255 60 60), rgb(255 10 84));
  color: #fff; border: none;
}
.nf-btn.primary:hover { box-shadow: 0 0 18px rgba(255 60 60 / 0.55); }
</style>
