<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "@/lib/utils";

interface Props {
  class?: HTMLAttributes["class"];
  /** 滚动方向，默认竖向 */
  direction?: "vertical" | "horizontal" | "both";
}

const props = withDefaults(defineProps<Props>(), {
  direction: "vertical",
});

const overflowClass = {
  vertical: "overflow-y-auto overflow-x-hidden",
  horizontal: "overflow-x-auto overflow-y-hidden",
  both: "overflow-auto",
};
</script>

<template>
  <div :class="cn('neon-scroll-area', overflowClass[props.direction], props.class)">
    <slot />
  </div>
</template>

<!-- 滚动条样式统一定义在全局 style.css 的 .neon-scroll-area，与文章代码块等 v-html 内容共用 -->
