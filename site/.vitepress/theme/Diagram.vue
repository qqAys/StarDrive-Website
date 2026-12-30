<script setup>
import { useData } from 'vitepress'
import { Monitor, Server, HardDrive, Database, ArrowDown, ArrowRightLeft } from '@lucide/vue'
defineProps({ flow: Boolean })
const { lang } = useData()
const t = (zh, en) => (lang.value.startsWith('en') ? en : zh)
</script>
<template>
  <figure
    class="diagram"
    :aria-label="
      flow ? t('直传流程', 'Direct transfer flow') : t('应用架构', 'Application architecture')
    "
  >
    <div><Monitor />{{ t('浏览器', 'Browser') }}</div>
    <small
      ><ArrowDown />{{
        flow
          ? t('请求上传授权', 'Request permission')
          : t('页面事件与 HTTP 请求', 'Page events and HTTP requests')
      }}</small
    >
    <div><Server />{{ flow ? 'StarDrive' : 'NiceGUI + FastAPI' }}</div>
    <small
      ><ArrowDown />{{
        flow
          ? t('校验会话与目录，返回分片签名', 'Validate session and path, sign parts')
          : t('授权与文件服务', 'Authorization and file services')
      }}</small
    >
    <div v-if="flow"><Monitor />{{ t('浏览器', 'Browser') }}<ArrowRightLeft />OSS / S3</div>
    <div v-else>
      <Database />SQLite <span>+</span> <HardDrive />{{ t('活跃存储档案', 'Active profile') }}
    </div>
    <small v-if="flow"><ArrowDown />{{ t('提交完成请求', 'Request completion') }}</small>
    <div v-if="flow">
      <Server />{{
        t(
          '服务端核对分片、检查配额并合并',
          'Server checks parts and quota, then completes the upload',
        )
      }}
    </div>
    <figcaption v-else>
      {{
        t(
          'SQLite 保存记录，文件保存在本地磁盘、OSS 或 S3。',
          'SQLite holds metadata. Local disk, OSS or S3 holds file contents.',
        )
      }}
    </figcaption>
  </figure>
</template>
