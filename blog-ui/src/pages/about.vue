<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
import { FlickeringGrid } from '@/components/ui/flickering-grid'
import { ColourfulText } from '@/components/ui/colourful-text'
import { Text3d } from '@/components/ui/text-3d'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { GlareCard } from '@/components/ui/glare-card'
import { BlurReveal } from '@/components/ui/blur-reveal'
import { GlowBorder } from '@/components/ui/glow-border'
import { InteractiveHoverButton } from '@/components/ui/interactive-hover-button'
import { IconCloud } from '@/components/ui/icon-cloud'

const techIcons = [
  'https://cdn.simpleicons.org/vuedotjs',
  'https://cdn.simpleicons.org/react',
  'https://cdn.simpleicons.org/typescript',
  'https://cdn.simpleicons.org/nodedotjs',
  'https://cdn.simpleicons.org/spring',
  'https://cdn.simpleicons.org/docker',
  'https://cdn.simpleicons.org/git',
  'https://cdn.simpleicons.org/python',
  'https://cdn.simpleicons.org/postgresql',
  'https://cdn.simpleicons.org/mysql',
  'https://cdn.simpleicons.org/redis',
  'https://cdn.simpleicons.org/linux',
  'https://cdn.simpleicons.org/nginx',
  'https://cdn.simpleicons.org/github',
  'https://cdn.simpleicons.org/visualstudiocode',
  'https://cdn.simpleicons.org/figma',
];
</script>

<template>
  <div class="about-page">
    <FlickeringGrid color="#ff3c3c" :square-size="6" :grid-gap="8" :max-opacity="0.35" class="fixed inset-0 z-0" />
    <div class="relative z-10">
      <!-- Header: full width -->
      <section class="header-section">
        <InteractiveHoverButton text="主页" class="back-btn" @click="router.push('/')" />
        <div class="page-container">
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
            <Text3d tag="h1" text-color="#000" stroke-color="#fff" shadow-color="#dc2626" :stroke-size="4" :shadow1-size="3" :shadow2-size="6" :animate="false" hoverable class="page-title" text="About" />
          </BlurReveal>
          <p class="page-subtitle"><ColourfulText text="关于我" /></p>
        </div>
      </section>
      <div class="header-glow"></div>

      <!-- Content with sidebars -->
      <div class="content-with-sidebars">
        <aside class="sidebar sidebar-left">
          <div class="sidebar-sticky" />
        </aside>

        <div class="main-content">
          <!-- Profile -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="profile-section">
            <div class="page-container">
              <div class="profile-card">
                <GlareCard class="!p-0" style="width:100%;aspect-ratio:auto">
                  <div class="flex gap-8 items-center p-8">
                    <div class="avatar-wrap">
                      <Avatar class="about-avatar size-28">
                        <AvatarImage src="https://api.dicebear.com/9.x/avataaars/svg?seed=Kane" alt="avatar" />
                        <AvatarFallback>K</AvatarFallback>
                      </Avatar>
                    </div>
                    <div class="profile-info">
                      <h2 class="profile-name">Kane</h2>
                      <p class="profile-bio">全栈开发者 · 技术写作者</p>
                      <p class="profile-desc">热爱探索技术与创造，专注于 Web 全栈开发，乐于分享知识与经验。</p>
                    </div>
                  </div>
                </GlareCard>
              </div>
            </div>
          </section>
          </BlurReveal>

          <!-- Intro -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="intro-section">
            <div class="page-container">
              <GlareCard class="!p-0" style="width:100%;aspect-ratio:auto">
                <div class="p-8 space-y-5">
                  <p class="intro-text">你好！我是 Kane，一名全栈开发者，专注于 Web 技术开发与架构设计。拥有多年前后端开发经验，热爱探索新技术并将复杂的问题转化为简洁的解决方案。</p>
                  <p class="intro-text">工作中主要使用 Vue、React、Spring Boot、Node.js 等技术栈，对分布式系统、数据库设计以及性能优化也有丰富的实战经验。业余时间喜欢写技术博客，分享自己的学习心得与实践总结。</p>
                  <p class="intro-text">这个博客是我记录技术成长与生活思考的地方，希望能通过文字与更多志同道合的朋友交流。如果你对某一篇文章有想法或建议，欢迎在评论区留言交流。</p>
                </div>
              </GlareCard>
            </div>
          </section>
          </BlurReveal>

          <!-- Skills -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="skills-section">
            <div class="page-container">
              <GlareCard class="!p-0" style="width:100%;aspect-ratio:auto">
                <div class="flex gap-8 p-8 items-start">
                  <div class="icon-cloud-wrap">
                    <IconCloud :images="techIcons" />
                  </div>
                  <div class="skill-tags-wrap">
                    <h3 class="skill-section-title">技术栈</h3>
                    <div class="skill-tags">
                      <span class="skill-tag">Vue.js</span>
                      <span class="skill-tag">React</span>
                      <span class="skill-tag">TypeScript</span>
                      <span class="skill-tag">Node.js</span>
                      <span class="skill-tag">Spring Boot</span>
                      <span class="skill-tag">Java</span>
                      <span class="skill-tag">Python</span>
                      <span class="skill-tag">Docker</span>
                      <span class="skill-tag">PostgreSQL</span>
                      <span class="skill-tag">MySQL</span>
                      <span class="skill-tag">Redis</span>
                      <span class="skill-tag">Git</span>
                      <span class="skill-tag">Linux</span>
                      <span class="skill-tag">Nginx</span>
                    </div>
                  </div>
                </div>
              </GlareCard>
            </div>
          </section>
          </BlurReveal>

          <!-- Social -->
          <BlurReveal :delay="0.15" blur="10px" :y-offset="30">
          <section class="social-section">
            <div class="page-container">
              <GlareCard class="!p-0" style="width:100%;aspect-ratio:auto">
                <div class="p-8">
                  <h3 class="social-section-title">社交链接</h3>
                  <div class="social-links">
                    <a href="https://github.com" target="_blank" class="social-link">
                      <svg viewBox="0 0 24 24" fill="currentColor" class="social-icon"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/></svg>
                      <span>GitHub</span>
                    </a>
                    <a href="mailto:hello@example.com" class="social-link">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="social-icon"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                      <span>Email</span>
                    </a>
                    <a href="https://juejin.cn" target="_blank" class="social-link">
                      <img src="https://cdn.simpleicons.org/juejin/white" alt="掘金" class="social-icon-img" />
                      <span>掘金</span>
                    </a>
                    <a href="https://www.zhihu.com" target="_blank" class="social-link">
                      <img src="https://cdn.simpleicons.org/zhihu/white" alt="知乎" class="social-icon-img" />
                      <span>知乎</span>
                    </a>
                    <a href="https://twitter.com" target="_blank" class="social-link">
                      <svg viewBox="0 0 24 24" fill="currentColor" class="social-icon"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                      <span>Twitter / X</span>
                    </a>
                  </div>
                </div>
              </GlareCard>
            </div>
          </section>
          </BlurReveal>
        </div>

        <aside class="sidebar sidebar-right">
          <div class="sidebar-sticky" />
        </aside>
      </div>
    </div>

    <footer class="site-footer">
      <div class="footer-container">
        <p class="footer-copy">&copy; 2026 KaneBlog</p>
        <p class="footer-powered">Powered by Vue &amp; Spring Boot</p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.about-page { min-height: 100svh; background: #000; position: relative; isolation: isolate; }
.page-container { max-width: 860px; margin: 0 auto; padding: 0 20px; }
.header-section { position: relative; padding: 80px 0 40px; text-align: center; background: rgba(0 0 0 / 0.6); backdrop-filter: blur(8px); }

.back-btn { position: absolute; top: 24px; left: 24px; }
:deep(.back-btn) { color: #000 !important; background: rgb(255 60 60) !important; border-color: rgb(255 60 60) !important; padding: 4px 18px !important; border-radius: 999px !important; font-size: 14px !important; }
:deep(.back-btn .bg-primary) { background: #000 !important; }
:deep(.back-btn .text-primary-foreground) { background: #000 !important; color: rgb(255 60 60) !important; }
.header-glow { height: 1px; background: linear-gradient(90deg, transparent, rgba(255 60 60 / 0.6) 20%, rgba(255 60 60 / 0.8) 50%, rgba(255 60 60 / 0.6) 80%, transparent); box-shadow: 0 0 12px rgba(255 60 60 / 0.4), 0 0 30px rgba(255 60 60 / 0.15); }
.page-title { font-size: 72px; }
.page-subtitle { font-size: 24px; color: rgb(255 255 255 / 0.5); margin: 0; }

.content-with-sidebars { display: grid; grid-template-columns: 1fr 1060px 1fr; width: 100%; }
.main-content { min-width: 0; }
.sidebar { background: rgba(0 0 0 / 0.15); backdrop-filter: blur(4px); border-left: 1px solid rgba(255 255 255 / 0.03); border-right: 1px solid rgba(255 255 255 / 0.03); display: flex; justify-content: center; }
.sidebar-section { padding: 20px; width: fit-content; }
.sidebar-sticky { position: sticky; top: 32px; }
.sidebar-section { padding: 20px; }
.sidebar-label { font-size: 13px; color: rgb(255 255 255 / 0.35); letter-spacing: 1px; text-transform: uppercase; }

.profile-section { padding: 40px 0 60px; }
.profile-card { }
.avatar-wrap { flex-shrink: 0; }
.about-avatar { cursor: pointer; transition: all 0.35s ease; box-shadow: 0 0 0 0 rgba(255 60 60 / 0); }
.about-avatar:hover { transform: scale(1.12); box-shadow: 0 0 0 4px rgba(255 60 60 / 0.6), 0 0 24px rgba(255 60 60 / 0.3); }
.profile-info { flex: 1; min-width: 0; }
.profile-name { font-size: 24px; font-weight: 700; color: rgb(255 255 255 / 0.95); margin: 0 0 6px; }
.profile-bio { font-size: 16px; color: rgb(255 60 60 / 0.85); margin: 0 0 12px; }
.profile-desc { font-size: 15px; color: rgb(255 255 255 / 0.5); margin: 0; line-height: 1.7; }

.intro-section { padding: 0 0 60px; }
.intro-text { font-size: 16px; color: rgb(255 255 255 / 0.55); line-height: 1.9; margin: 0; }

.skills-section { padding: 0 0 60px; }
.icon-cloud-wrap { flex-shrink: 0; width: 280px; height: 280px; }
.skill-tags-wrap { flex: 1; min-width: 0; }
.skill-section-title { font-size: 18px; font-weight: 600; color: rgb(255 255 255 / 0.85); margin: 0 0 16px; }
.skill-tags { display: flex; flex-wrap: wrap; gap: 10px; }
.skill-tag { padding: 6px 16px; border-radius: 999px; border: 1px solid rgba(255 60 60 / 0.4); color: rgb(255 255 255 / 0.75); font-size: 13px; cursor: pointer; transition: all 0.25s ease; }
.skill-tag:hover { background: rgba(255 60 60 / 0.15); border-color: rgba(255 60 60 / 0.8); color: rgb(255 255 255 / 0.95); }

.social-section { padding: 0 0 60px; }
.social-section-title { font-size: 18px; font-weight: 600; color: rgb(255 255 255 / 0.85); margin: 0 0 20px; }
.social-links { display: flex; flex-wrap: wrap; gap: 16px; }
.social-link { display: inline-flex; align-items: center; gap: 10px; padding: 10px 20px; border-radius: 12px; border: 1px solid rgba(255 255 255 / 0.08); background: rgba(255 255 255 / 0.03); color: rgb(255 255 255 / 0.65); text-decoration: none; font-size: 14px; transition: all 0.25s ease; cursor: pointer; }
.social-link:hover { background: rgba(255 60 60 / 0.1); border-color: rgba(255 60 60 / 0.4); color: rgb(255 255 255 / 0.9); }
.social-icon { width: 22px; height: 22px; flex-shrink: 0; }
.social-icon-img { width: 22px; height: 22px; flex-shrink: 0; }

.site-footer { position: relative; z-index: 1; border-top: 1px solid rgba(255 255 255 / 0.08); background: #000; padding: 40px 0; }
.footer-container { max-width: 860px; margin: 0 auto; padding: 0 20px; display: flex; justify-content: space-between; align-items: center; }
.footer-copy { font-size: 14px; color: rgb(156 163 175); margin: 0; }
.footer-powered { font-size: 13px; color: rgb(107 114 128); margin: 0; }
</style>

<style>
#app { width: 100% !important; max-width: none !important; background: #000 !important; border-inline: none !important; }
</style>
