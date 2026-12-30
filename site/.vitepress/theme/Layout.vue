<script setup>
import Theme from 'vitepress/theme-without-fonts'
import { useData } from 'vitepress'
import { ref, onMounted } from 'vue'
import { Monitor, Sun, Moon, GitBranch } from '@lucide/vue'
import { repository } from '../../../navigation.mjs'
import { revision } from '../../../upstream.mjs'
const { lang, frontmatter } = useData()
const t = (zh, en) => (lang.value === 'zh-CN' ? zh : en)
const key = 'vitepress-theme-appearance'
const mode = ref('auto')
onMounted(() => {
  mode.value = localStorage.getItem(key) || 'auto'
})
function change() {
  const oldValue = localStorage.getItem(key)
  localStorage.setItem(key, mode.value)
  window.dispatchEvent(
    new StorageEvent('storage', { key, oldValue, newValue: mode.value, storageArea: localStorage }),
  )
}
</script>
<template>
  <Theme.Layout>
    <template #nav-bar-content-after>
      <label class="mode">
        <component
          :is="mode === 'auto' ? Monitor : mode === 'dark' ? Moon : Sun"
          :size="18"
          aria-hidden="true"
        />
        <select v-model="mode" :aria-label="t('外观', 'Appearance')" @change="change">
          <option value="auto">{{ t('跟随系统', 'System') }}</option>
          <option value="light">{{ t('浅色', 'Light') }}</option>
          <option value="dark">{{ t('深色', 'Dark') }}</option>
        </select></label
      >
    </template>
    <template #doc-footer-before>
      <a
        v-if="frontmatter.source"
        class="source"
        :href="repository + '/blob/' + revision + '/' + frontmatter.source"
        ><GitBranch :size="15" />{{ t('查看原文', 'Source in Chinese') }}
        <code>{{ revision.slice(0, 7) }}</code></a
      >
    </template>
  </Theme.Layout>
</template>
