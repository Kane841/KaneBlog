// ==================================================================
// 集中 Mock 数据层：内存数据库（仅本地演示用，刷新页面后重置）
// 第四阶段数据闭环：页面 → api/index.ts → http → mock 拦截
// 后端就绪后，将 mock/index.ts 的 MOCK_ENABLED 置 false 即可整体切换
// ==================================================================
import type { AuthUser } from '@/composables/useAuth'
import type { AdminArticle, CategoryItem, TagItem, AdminUser, CommentFloor, ReplyNotice, FriendItem, FriendApplication } from '../index'

/** mock 账号：含明文密码，仅供本地演示 */
export interface MockAccount extends AuthUser {
  password: string
}

/** mock 文章：管理字段 + 正文与互动状态（单会话演示，点赞/收藏不区分用户） */
export interface MockArticle extends AdminArticle {
  content: string
  author: string
  authorAvatar: string
  liked: boolean
  likeCount: number
  favorited: boolean
  favoriteCount: number
}

export const AVATAR_KANE = 'https://api.dicebear.com/9.x/avataaars/svg?seed=Kane'
export const AVATAR_GUEST = 'https://api.dicebear.com/9.x/avataaars/svg?seed=Guest'

/** 演示文章通用正文模板 */
function buildContent(title: string, summary: string): string {
  return [
    '## 前言',
    '',
    summary,
    '',
    '## 正文',
    '',
    `这里是《${title}》的演示正文，由集中 Mock 数据层生成。`,
    '',
    '- 要点一：先明确问题边界，再动手写代码',
    '- 要点二：小步提交，保持构建常绿',
    '- 要点三：把踩过的坑沉淀成文档',
    '',
    '```ts',
    "console.log('hello, KaneBlog')",
    '```',
    '',
    '> 接入后端后，这里将展示真实文章内容。',
  ].join('\n')
}

/** 文章 1 使用完整演示正文（与旧版文章页占位内容一致） */
const ARTICLE_1_CONTENT = `
## 前言

组合式 API（Composition API）是 Vue 3 最核心的特性之一，它让我们能够以**函数式**的方式组织组件逻辑。

## 为什么需要组合式 API

选项式 API 在组件变大后，同一个功能的逻辑会被拆散在 \`data\`、\`methods\`、\`computed\` 等选项中，维护成本高。

组合式 API 的优势：

1. 逻辑按功能聚合，可读性更强
2. 更好的 TypeScript 类型推导
3. 通过组合函数（composables）轻松复用逻辑

## 快速上手

\`\`\`ts
import { ref, computed } from 'vue'

const count = ref(0)
const double = computed(() => count.value * 2)

function increment() {
  count.value++
}
\`\`\`

> 提示：在 Vite 项目中没有 auto-import，所有 API 都需要显式从 \`vue\` 导入。

## 总结

组合式 API 并不是对选项式 API 的否定，而是为**复杂场景**提供了更灵活的组织方式。
`

/** 文章种子：14 篇已发布（沿用旧版首页假数据）+ 2 篇草稿（沿用旧版后台假数据） */
function seedArticle(
  id: number,
  title: string,
  summary: string,
  category: string,
  tags: string[],
  publishedAt: string,
  views: number,
  extra?: Partial<MockArticle>,
): MockArticle {
  return {
    id, title, summary, category, tags, publishedAt, views,
    cover: null,
    pinned: false,
    status: 'published',
    content: buildContent(title, summary),
    author: 'Kane',
    authorAvatar: AVATAR_KANE,
    liked: false,
    likeCount: Math.floor(views / 30),
    favorited: false,
    favoriteCount: Math.floor(views / 80),
    ...extra,
  }
}

const articles: MockArticle[] = [
  seedArticle(1, 'Vue 3 组合式 API 实战指南', '从 ref/computed 到 composables 抽取，聊聊组合式 API 在大型组件中的逻辑组织方式。', '前端', ['Vue', 'TypeScript'], '2026-07-28', 1024, { pinned: true, content: ARTICLE_1_CONTENT, likeCount: 36, favoriteCount: 12 }),
  seedArticle(2, 'Spring Boot 统一响应与异常处理', '用 @RestControllerAdvice 搭建全局异常拦截，前后端约定 code/message/data 三段式结构。', '后端', ['Spring Boot', 'Java'], '2026-07-25', 866),
  seedArticle(3, '博客项目复盘：从 0 到 1 的技术选型', '为什么选 Vite 而不是 Nuxt？红黑主题的设计系统是怎么沉淀下来的？', '随笔', ['复盘'], '2026-07-22', 512),
  seedArticle(4, 'JWT 鉴权从原理到落地', '三段式 Token 的结构、签名验证流程，以及在 Spring Security 中的拦截器实现。', '后端', ['JWT', 'Security'], '2026-07-20', 743),
  seedArticle(5, 'CSS 现代布局：Grid 与容器查询', '五区域布局的 1fr 1060px 1fr 轨道设计，以及 sticky 在 flex 容器中的失效陷阱。', '前端', ['CSS', '布局'], '2026-07-18', 621),
  seedArticle(6, 'MySQL 索引优化实践笔记', '从慢查询日志定位到联合索引设计，一次真实的列表接口优化过程。', '后端', ['MySQL', '性能'], '2026-07-15', 934),
  seedArticle(7, '我的开源工具链分享', '编辑器、终端、效率工具……这些年沉淀下来的日常开发装备清单。', '随笔', ['工具'], '2026-07-12', 458),
  seedArticle(8, 'TypeScript 类型体操入门', '从 infer 到模板字面量类型，用几个实战例子理解类型编程的思维方式。', '前端', ['TypeScript'], '2026-07-10', 702),
  seedArticle(9, 'Redis 缓存穿透与雪崩应对', '布隆过滤器、空值缓存、过期时间打散——缓存三大经典问题的工程化解法。', '后端', ['Redis', '缓存'], '2026-07-08', 815),
  seedArticle(10, '读《程序员修炼之道》有感', '关于技术债、石头汤与知识组合，这本书里最打动我的三个观点。', '随笔', ['读书'], '2026-07-05', 389),
  seedArticle(11, 'Vite 插件机制浅析', '从 rollup 钩子到 Vite 独有钩子，写一个自动生成路由的小插件练练手。', '前端', ['Vite', '工程化'], '2026-07-02', 566),
  seedArticle(12, '单元测试在博客项目中的取舍', '不是所有代码都值得测：聊聊测试金字塔在个人项目里的实用主义策略。', '后端', ['测试'], '2026-06-28', 431),
  seedArticle(13, '从实习到转正：我的一年成长记录', '回顾过去一年踩过的坑与学到的东西，写给同样在路上的你。', '随笔', ['成长'], '2026-06-25', 998),
  seedArticle(14, 'WebSocket 实时通知方案设计', '评论回复提醒怎么做到准实时？心跳、重连与降级轮询的完整方案。', '后端', ['WebSocket'], '2026-06-20', 677),
  seedArticle(15, 'CSS 红黑主题设计笔记（草稿）', '主色、辅色与发光效果的取值原则，正在整理中。', '前端', ['CSS'], '', 0, { status: 'draft', likeCount: 0, favoriteCount: 0 }),
  seedArticle(16, 'Redis 分布式锁实现要点（草稿）', 'setnx、看门狗与 RedLock 的争议，草稿待补充。', '后端', ['Redis'], '', 0, { status: 'draft', likeCount: 0, favoriteCount: 0 }),
]

/** 评论种子：按文章 id 归档（沿用旧版文章页假数据） */
const comments: Record<number, CommentFloor[]> = {
  1: [
    {
      id: 1,
      author: '前端小白',
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=C1',
      time: '2026-07-28 14:32',
      content: '写得太好了！组合式 API 的逻辑聚合确实解决了我维护大组件的痛点。',
      replies: [
        { id: 11, author: 'Kane', avatar: AVATAR_KANE, time: '2026-07-28 15:01', content: '谢谢支持！后面会出 composables 实战篇。', replyTo: '前端小白' },
        { id: 12, author: '路人甲', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=C2', time: '2026-07-28 16:20', content: '期待实战篇 +1', replyTo: 'Kane' },
      ],
    },
    {
      id: 2,
      author: 'TS 爱好者',
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=C3',
      time: '2026-07-29 09:15',
      content: '类型推导那块深有体会，defineProps 泛型写法比选项式舒服太多了。',
      replies: [],
    },
  ],
}

export const db = {
  /** 登录账号（演示：博主 kane@example.com / admin123，访客 v1@test.com / 123456） */
  accounts: [
    { id: 1, name: 'Kane', email: 'kane@example.com', avatar: AVATAR_KANE, role: 'ADMIN', password: 'admin123' },
    { id: 2, name: 'visitor1', email: 'v1@test.com', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=V1', role: 'USER', password: '123456' },
  ] as MockAccount[],

  articles,
  comments,

  /** 当前用户收藏的文章 id（单会话演示） */
  favorites: [1, 2, 3] as number[],

  replyNotices: [
    { id: 1, from: 'Kane', avatar: AVATAR_KANE, content: '谢谢支持！后面会出 composables 实战篇。', time: '2026-07-28 15:01', articleId: 1, articleTitle: 'Vue 3 组合式 API 实战指南' },
    { id: 2, from: '路人甲', avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=C2', content: '同问，期待作者解答～', time: '2026-07-29 10:42', articleId: 2, articleTitle: 'Spring Boot 统一响应与异常处理' },
  ] as ReplyNotice[],

  /** articleCount 为占位值，读取时按 articles 实时计算 */
  categories: [
    { id: 1, name: '前端', description: 'Vue / Vite / CSS 等前端技术', articleCount: 0 },
    { id: 2, name: '后端', description: 'Spring Boot / MySQL / Redis', articleCount: 0 },
    { id: 3, name: '随笔', description: '生活记录与思考', articleCount: 0 },
  ] as CategoryItem[],

  tags: [
    { id: 1, name: 'Vue', articleCount: 0 },
    { id: 2, name: 'Spring Boot', articleCount: 0 },
    { id: 3, name: 'Vite', articleCount: 0 },
    { id: 4, name: 'MySQL', articleCount: 0 },
    { id: 5, name: 'TypeScript', articleCount: 0 },
    { id: 6, name: 'Redis', articleCount: 0 },
    { id: 7, name: 'CSS', articleCount: 0 },
    { id: 8, name: '生活', articleCount: 0 },
  ] as TagItem[],

  adminUsers: [
    { id: 2, username: 'visitor1', email: 'v1@test.com', role: 'ROLE_USER', createdAt: '2026-07-20', lastActiveAt: '2026-07-29', commentCount: 8, bookmarkCount: 15 },
    { id: 3, username: 'visitor2', email: 'v2@test.com', role: 'ROLE_USER', createdAt: '2026-07-22', lastActiveAt: '2026-07-26', commentCount: 2, bookmarkCount: 3 },
    { id: 4, username: 'coder_lee', email: 'lee@test.com', role: 'ROLE_USER', createdAt: '2026-07-24', lastActiveAt: '2026-07-28', commentCount: 5, bookmarkCount: 9 },
    { id: 5, username: 'night_owl', email: 'owl@test.com', role: 'ROLE_USER', createdAt: '2026-07-26', lastActiveAt: '2026-07-27', commentCount: 1, bookmarkCount: 0 },
  ] as AdminUser[],

  friendApplications: [
    {
      id: 1,
      name: '小码农日记',
      url: 'https://coder-diary.example.com',
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Apply1',
      message: '专注后端与架构笔记，希望和 KaneBlog 交换友链～',
      status: 'pending',
      createdAt: '2026-07-28 14:20',
    },
    {
      id: 2,
      name: '前端摸鱼站',
      url: 'https://fe-fish.example.com',
      avatar: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Apply2',
      message: '分享 Vue/React 实战，内容质量很高，申请友链！',
      status: 'pending',
      createdAt: '2026-07-29 09:15',
    },
  ] as FriendApplication[],

  friends: [
    { name: '示例博客 1', designation: 'https://example.com', quote: '很高兴和 KaneBlog 交换友链！这里的技术文章质量很高，推荐大家常来逛逛。', image: 'https://api.dicebear.com/9.x/avataaars/svg?seed=F1' },
    { name: '示例博客 2', designation: 'https://example.com', quote: '一直在关注这个博客，排版和内容都很棒，期待更多关于前端工程化的分享。', image: 'https://api.dicebear.com/9.x/avataaars/svg?seed=F2' },
    { name: '示例博客 3', designation: 'https://example.com', quote: '从这里学到了很多 Spring Boot 实战经验，感谢博主的无私分享，共同进步！', image: 'https://api.dicebear.com/9.x/avataaars/svg?seed=F3' },
    { name: '示例博客 4', designation: 'https://example.com', quote: '博主的文笔很有趣，技术之余还能看到生活随笔，是我每周必读的博客之一。', image: 'https://api.dicebear.com/9.x/avataaars/svg?seed=F4' },
    { name: '示例博客 5', designation: 'https://example.com', quote: '希望我们的友谊地久天长，也欢迎大家来我的小站做客，一起交流技术与想法。', image: 'https://api.dicebear.com/9.x/avataaars/svg?seed=F5' },
    { name: '示例博客 6', designation: 'https://example.com', quote: '黑红配色的主题太酷了！期待更多炫酷的交互效果，互相学习，共同成长。', image: 'https://api.dicebear.com/9.x/avataaars/svg?seed=F6' },
  ] as FriendItem[],
}

/** 当前会话（mock 层的“登录态”，登录/注册时写入，登出清除） */
export const session = {
  user: null as MockAccount | null,
}

/** 自增 id 计数器 */
export const nextId = {
  article: 17,
  comment: 100,
  category: 4,
  tag: 9,
  account: 3,
  adminUser: 6,
  friendApplication: 3,
}
