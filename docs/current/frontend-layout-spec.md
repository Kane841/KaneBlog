# 博客前端 — 通用页面布局规范

## 五区域布局结构

```
┌──────────────────────────────────────────┐
│  ① 页眉区 (Header)                       │  全宽，FlickeringGrid 红色闪烁网格背景
│    顶部分隔线 (CSS glow-line)              │  Text3d 红黑主题标题 + ColourfulText 副标题
│    标题 + 副标题                           │  半透明黑底毛玻璃 (rgba(0,0,0/0.6) + backdrop-blur)
│    底部分隔线 (CSS glow-line)              │  上下红色渐变发光分隔线 (header-glow)
├──────┬─────────────────────┬─────────────┤
│  ②   │  ③ 主内容区          │  ④          │  ②④ 侧边栏: 半透明黑底毛玻璃 (rgba(0,0,0/0.15) + backdrop-blur)
│ 左侧  │  (每页不同)          │  右侧       │  ③ 主内容: 每页替换组件, 容器 .page-container { max-width: 860px; margin: 0 auto; }
│ 边栏  │                     │  边栏       │  网格: grid-template-columns: 1fr minmax(auto,860px) 1fr
├──────┴─────────────────────┴─────────────┤
│  ⑤ 页脚 (Footer)                         │  纯黑底 + 分隔线
│    © 2026 KaneBlog · Powered by Vue...   │  max-width: 860px 居中
└──────────────────────────────────────────┘
```

## 固定组件清单

| 区域 | 组件/样式 | 说明 |
|:---|:---|:---|
| 背景 | `FlickeringGrid` | color="#ff3c3c", square-size=6, max-opacity=0.35, fixed z-0 |
| 容器 | `#app { width:100%; background:#000 }` | 全局覆盖，全宽黑底 |
| 标题 | `Text3d` | text-color="#000", stroke-color="#fff", shadow-color="#dc2626", hoverable |
| 副标题 | `ColourfulText` | text="xxx" |
| 分隔线 | CSS `.header-glow` | 1px, red gradient + box-shadow glow |
| 侧边栏 | CSS `.sidebar` | bg:rgba(0,0,0/0.15), backdrop-filter:blur(4px), 内容居中 |
| 信息卡 | `GlareCard` | 内部有红色 border-2, 悬停 3D 光效 |
| 头像 | shadcn-vue `Avatar` | `.about-avatar` hover 缩放 + 红色发光 |
| 页脚 | HTML + CSS | #000 背景, 860px 居中, 分隔线 |

## 通用 CSS 变量/类

- `.page-container` — 总宽 860px, 居中
- `.content-with-sidebars` — grid: 1fr 860px 1fr
- `.sidebar` — 侧边栏, 半透明黑底毛玻璃
- `header-glow` — 红色渐变发光分隔线

## 创建新页面的步骤

1. 复制 `about.vue` 作为模板（包含完整的五区域布局）
2. 修改 `<title>` 和副标题
3. 替换 `<main-content>` 内的组件和内容
4. 在路由 `router/index.ts` 注册页面路径
5. 页面间导航通过 `RouterLink` 或 `router.push()`

## 已有组件

- `FlickeringGrid` — 闪烁网格背景
- `Text3d` — 3D 立体字体
- `ColourfulText` — 逐字变色
- `GlareCard` — 鼠标跟随反光卡片
- `BlurReveal` — 滚动模糊揭示
- `IconCloud` — 3D 图标旋转球
- `Avatar` (+AvatarImage, AvatarFallback) — shadcn-vue 头像
- `Button` 系列: `RainbowButton`, `RippleButton`, `InteractiveHoverButton`
