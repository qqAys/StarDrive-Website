<script setup>
import { useData, withBase } from 'vitepress'
import { computed, ref, onMounted } from 'vue'
import { Expand, X } from '@lucide/vue'
const props = defineProps({ scene: String, hero: Boolean })
const { lang, isDark } = useData()
const ready = ref(false)
onMounted(() => (ready.value = true))
const darkMedia = computed(() =>
  ready.value ? (isDark.value ? 'all' : '(max-width: 0px)') : '(prefers-color-scheme: dark)',
)
const mobile = computed(() => props.scene === 'files' && props.hero)
const opened = ref(false)
const zoom = ref(false)
function open() {
  zoom.value = false
  opened.value = true
  dialog.value.showModal()
}
const en = computed(() => lang.value.startsWith('en'))
const dialog = ref()
const alt = computed(
  () =>
    ({
      files: ['文件网格和目录树', 'Files in grid view and the folder tree'],
      preview: ['在线预览插画', 'Image preview'],
      upload: ['待上传文件队列', 'Upload queue'],
      share: ['分享链接有效期与打开次数', 'Expiry and open limits for a share link'],
      storage: ['新建 S3 存储配置', 'New S3 storage profile'],
    })[props.scene][en.value ? 1 : 0],
)
const src = (dark, mobile = false) =>
  withBase(
    '/shots/' +
      (en.value ? 'en' : 'zh') +
      '-' +
      (mobile ? 'mobile' : props.scene) +
      '-' +
      (dark ? 'dark' : 'light') +
      '.webp',
  )
defineExpose({ open })
</script>
<template>
  <div class="shot" :class="{ hero }">
    <button
      class="surface"
      type="button"
      @click="open"
      :aria-label="(en ? 'Enlarge ' : '放大查看') + alt"
    >
      <picture>
        <source
          v-if="mobile"
          :media="darkMedia + ' and (max-width: 560px)'"
          :srcset="src(true, true)"
          width="390"
          height="752"
        />
        <source
          v-if="mobile"
          media="(max-width: 560px)"
          :srcset="src(false, true)"
          width="390"
          height="752"
        />
        <source :media="darkMedia" :srcset="src(true)" />
        <img
          :src="src(false)"
          :alt="alt"
          width="1140"
          height="772"
          :loading="hero ? 'eager' : 'lazy'"
          :fetchpriority="hero ? 'high' : 'auto'"
        /> </picture
      ><Expand v-if="!hero" :size="18" />
    </button>
    <dialog ref="dialog" :aria-label="alt" @click.self="dialog.close()" @close="opened = false">
      <template v-if="opened">
        <button class="dismiss" :aria-label="en ? 'Close' : '关闭'" @click="dialog.close()">
          <X />
        </button>
        <button
          class="zoom"
          :class="{ actual: zoom }"
          :aria-pressed="zoom"
          :aria-label="en ? 'Actual size' : '原始尺寸'"
          @click="zoom = !zoom"
        >
          <img :src="src(isDark)" :alt="alt" />
        </button>
      </template>
    </dialog>
  </div>
</template>
