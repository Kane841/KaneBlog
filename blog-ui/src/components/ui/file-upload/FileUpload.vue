<script lang="ts" setup>
import type { HTMLAttributes } from "vue";
import { cn } from "@inspira-ui/plugins";
import { Motion } from "motion-v";
import { onBeforeUnmount, ref } from "vue";

interface FileUploadProps {
  class?: HTMLAttributes["class"];
  /** input accept，如 image/* */
  accept?: string;
  /** 是否允许多选，默认 true；关闭后每次选择会替换旧文件 */
  multiple?: boolean;
  /** 主标题 */
  title?: string;
  /** 副标题 */
  description?: string;
}

const props = withDefaults(defineProps<FileUploadProps>(), {
  multiple: true,
  title: "Upload file",
  description: "Drag or drop your files here or click to upload",
});

const emit = defineEmits<{
  (e: "onChange", files: File[]): void;
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const files = ref<File[]>([]);
// 与 files 一一对应的图片预览地址，非图片为空串
const previews = ref<string[]>([]);
const isActive = ref<boolean>(false);

function syncPreviews() {
  previews.value.forEach((url) => url && URL.revokeObjectURL(url));
  previews.value = files.value.map((file) =>
    file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
  );
}

function handleFileChange(newFiles: File[]) {
  files.value = props.multiple ? [...files.value, ...newFiles] : newFiles.slice(-1);
  syncPreviews();
  emit("onChange", files.value);
}

function removeFile(idx: number, e: Event) {
  e.stopPropagation();
  const [url] = previews.value.splice(idx, 1);
  if (url) URL.revokeObjectURL(url);
  files.value.splice(idx, 1);
  emit("onChange", files.value);
}

function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  if (!input.files) return;
  handleFileChange(Array.from(input.files));
  // 允许再次选择同一文件
  input.value = "";
}

function handleClick() {
  fileInputRef.value?.click();
}

function handleEnter() {
  isActive.value = true;
}
function handleLeave() {
  isActive.value = false;
}
function handleDrop(e: DragEvent) {
  isActive.value = false;
  const droppedFiles = e.dataTransfer?.files ? Array.from(e.dataTransfer.files) : [];
  if (droppedFiles.length) handleFileChange(droppedFiles);
}

onBeforeUnmount(() => {
  previews.value.forEach((url) => url && URL.revokeObjectURL(url));
});
</script>

<template>
  <div
    :class="cn(`w-full`, $props.class)"
    @dragover.prevent="handleEnter"
    @dragleave="handleLeave"
    @drop.prevent="handleDrop"
    @mouseover="handleEnter"
    @mouseleave="handleLeave"
  >
    <div
      class="group/file relative block w-full cursor-pointer overflow-hidden rounded-lg p-10"
      @click="handleClick"
    >
      <input
        ref="fileInputRef"
        type="file"
        class="hidden"
        :accept="props.accept"
        :multiple="props.multiple"
        @change="onFileChange"
      />

      <!-- Grid pattern -->
      <div
        class="pointer-events-none absolute inset-0 mask-[radial-gradient(ellipse_at_center,white,transparent)]"
      >
        <slot />
      </div>

      <!-- Content -->
      <div class="flex flex-col items-center justify-center">
        <p
          class="relative z-20 font-sans text-base font-bold text-neutral-700 dark:text-neutral-300"
        >
          {{ props.title }}
        </p>
        <p
          class="relative z-20 mt-2 font-sans text-base font-normal text-neutral-400 dark:text-neutral-400"
        >
          {{ props.description }}
        </p>

        <div class="relative mx-auto mt-10 w-full max-w-xl space-y-4">
          <Motion
            v-for="(file, idx) in files"
            :key="`file-${idx}`"
            :initial="{ opacity: 0, scaleX: 0 }"
            :animate="{ opacity: 1, scaleX: 1 }"
            class="relative z-40 mx-auto flex w-full flex-col items-start justify-start overflow-hidden rounded-md bg-white p-4 shadow-sm dark:bg-neutral-900"
          >
            <div class="flex w-full items-center justify-between gap-4">
              <!-- 图片预览缩略图 -->
              <img
                v-if="previews[idx]"
                :src="previews[idx]"
                :alt="file.name"
                class="size-14 shrink-0 rounded-md object-cover"
              />
              <Motion
                as="p"
                :initial="{ opacity: 0 }"
                :animate="{ opacity: 1 }"
                class="max-w-xs flex-1 truncate text-base text-neutral-700 dark:text-neutral-300"
              >
                {{ file.name }}
              </Motion>
              <Motion
                as="p"
                :initial="{ opacity: 0 }"
                :animate="{ opacity: 1 }"
                class="shadow-input w-fit shrink-0 rounded-lg px-2 py-1 text-sm text-neutral-600 dark:bg-neutral-800 dark:text-white"
              >
                {{ (file.size / (1024 * 1024)).toFixed(2) }} MB
              </Motion>
              <!-- 删除按钮 -->
              <button
                type="button"
                class="flex size-6 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-800 dark:hover:bg-neutral-700 dark:hover:text-white"
                aria-label="移除文件"
                @click="removeFile(idx, $event)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-4"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
              </button>
            </div>

            <div
              class="mt-2 flex w-full flex-col items-start justify-between text-sm text-neutral-600 md:flex-row md:items-center dark:text-neutral-400"
            >
              <Motion
                as="p"
                :initial="{ opacity: 0 }"
                :animate="{ opacity: 1 }"
                class="rounded-md bg-gray-100 px-1.5 py-1 text-sm dark:bg-neutral-800"
              >
                {{ file.type || "unknown type" }}
              </Motion>
              <Motion
                as="p"
                :initial="{ opacity: 0 }"
                :animate="{ opacity: 1 }"
              >
                modified {{ new Date(file.lastModified).toLocaleDateString() }}
              </Motion>
            </div>
          </Motion>

          <template v-if="!files.length">
            <Motion
              as="div"
              class="relative z-40 mx-auto mt-4 flex h-32 w-full max-w-32 items-center justify-center rounded-md bg-white shadow-[0px_10px_50px_rgba(0,0,0,0.1)] group-hover/file:shadow-2xl dark:bg-neutral-900"
              :initial="{
                x: 0,
                y: 0,
                opacity: 1,
              }"
              :transition="{
                type: 'spring',
                stiffness: 300,
                damping: 20,
              }"
              :animate="
                isActive
                  ? {
                      x: 20,
                      y: -20,
                      opacity: 0.9,
                    }
                  : {}
              "
            >
              <svg viewBox="0 0 20 20" fill="currentColor" class="size-5 text-neutral-600 dark:text-neutral-400"><path fill-rule="evenodd" d="M10 3a.75.75 0 0 1 .55.24l3.25 3.5a.75.75 0 1 1-1.1 1.02L10.75 5.66v6.59a.75.75 0 0 1-1.5 0V5.66L7.3 7.76a.75.75 0 0 1-1.1-1.02l3.25-3.5A.75.75 0 0 1 10 3Zm-7 8.75a.75.75 0 0 1 .75.75v3c0 .414.336.75.75.75h11a.75.75 0 0 0 .75-.75v-3a.75.75 0 0 1 1.5 0v3A2.25 2.25 0 0 1 16.25 18H4.75A2.25 2.25 0 0 1 2.5 15.75v-3a.75.75 0 0 1 .75-.75Z" clip-rule="evenodd" /></svg>
            </Motion>

            <div
              :class="
                cn(
                  `absolute inset-0 z-30 mx-auto mt-4 flex h-32 w-full max-w-32 items-center justify-center rounded-md border border-dashed border-sky-400 bg-transparent transition-opacity`,
                  isActive && 'opacity-100',
                  !isActive && 'opacity-0',
                )
              "
            />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.group-hover\/file\:shadow-2xl:hover {
  box-shadow: 0px 10px 20px rgba(0, 0, 0, 0.25);
}

.transition-opacity {
  transition: opacity 0.3s ease;
}
</style>
