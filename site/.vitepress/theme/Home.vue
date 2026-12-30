<script setup>
import { useData, withBase } from 'vitepress'
import { computed, ref } from 'vue'
import {
  CodeXml,
  ArrowRight,
  ArrowUpRight,
  FolderOpen,
  CloudUpload,
  Image,
  Link2,
  HardDrive,
  Maximize2,
  Check,
  Copy,
  Terminal,
} from '@lucide/vue'
import { repository, pathFor } from '../../../navigation.mjs'
const { lang } = useData()
const en = computed(() => lang.value.startsWith('en'))
const t = (zh, eng) => (en.value ? eng : zh)
const guide = (id) => withBase(pathFor(id, en.value))
const scenes = [
  [
    'files',
    FolderOpen,
    '文件管理',
    'Files',
    '按名称、类型、大小和日期筛选，也可以从任意目录向下搜索。',
    'Filter by name, type, size or date. Search inside a folder or across your files.',
  ],
  [
    'upload',
    CloudUpload,
    '上传',
    'Upload',
    '将文件夹拖入上传窗口，保留目录层级。同名文件默认跳过，可单独确认覆盖。',
    'Drop folders into the queue to keep their structure. Choose whether to replace existing files.',
  ],
  [
    'preview',
    Image,
    '预览',
    'Preview',
    '按空格预览图片、文档或代码。用上下键切换文件，在文本预览里查找内容。',
    'Press Space to preview images, documents or code. Move between files with the arrow keys.',
  ],
  [
    'share',
    Link2,
    '分享与收件',
    'Links',
    '用分享链接发文件，用上传链接收件。访客上传时无法浏览目录或覆盖已有文件。',
    'Share files or collect them with an upload link. Contributors cannot browse the folder or overwrite files.',
  ],
  [
    'storage',
    HardDrive,
    '存储',
    'Storage',
    '在本地磁盘、阿里云 OSS 和 S3 兼容存储间切换。每个实例同时使用一个档案。',
    'Use local disk, Alibaba Cloud OSS or S3-compatible storage. One profile is active at a time.',
  ],
]
const selected = ref(0),
  shot = ref(),
  copied = ref(false),
  failed = ref(false)
const current = computed(() => scenes[selected.value])
const commands =
  'git clone https://github.com/qqAys/StarDrive.git &&\ncd StarDrive &&\n(umask 077\n  printf \'STARDRIVE_APP_SECRET=%s\\nSTARDRIVE_APP_SETUP_TOKEN=%s\\n\' \\\n    "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env\n) &&\ndocker compose -f docker-compose.build.yml up -d --build'
async function copy() {
  try {
    await navigator.clipboard.writeText(commands)
    copied.value = true
    failed.value = false
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    failed.value = true
  }
}
</script>
<template>
  <div class="landing">
    <main>
      <header class="intro">
        <h1>StarDrive</h1>
        <p>
          {{
            t(
              '面向个人和小团队的自托管文件管理应用',
              'A self-hosted file manager for individuals and small teams.',
            )
          }}
        </p>
        <div class="actions">
          <a class="primary" :href="guide('start')"
            >{{ t('快速开始', 'Quick start') }} <ArrowRight
          /></a>
          <a :href="repository"><CodeXml />{{ t('查看源码', 'View source') }}</a>
        </div>
      </header>
      <section class="showroom" :aria-label="t('产品界面', 'Product tour')">
        <div class="scene-bar">
          <div role="group" :aria-label="t('切换界面', 'Choose a view')">
            <button
              v-for="([id, icon, cn, english], i) in scenes"
              :key="id"
              :aria-pressed="selected === i"
              @click="selected = i"
            >
              <component :is="icon" />{{ t(cn, english) }}
            </button>
          </div>
          <button class="expand" @click="shot.open()">
            <Maximize2 />{{ t('放大查看', 'Enlarge') }}
          </button>
        </div>
        <Shot :scene="current[0]" hero ref="shot" />
        <div class="caption" aria-live="polite">
          <p>{{ current[en ? 5 : 4] }}</p>
          <a :href="guide(current[0])">{{ t('阅读指南', 'Read the guide') }} <ArrowRight /></a>
        </div>
      </section>
      <section class="paths">
        <h2>{{ t('文件放在哪里，怎么传输？', 'Where do files go?') }}</h2>
        <div class="detail">
          <div>
            <h3>{{ t('本地磁盘', 'Local disk') }}</h3>
            <p>
              {{
                t(
                  '默认将文件写入服务器的数据目录。每个账号有独立的文件根目录。备份时一并保留数据库、文件和应用密钥。',
                  'Files go into the server’s data directory by default. Each account has its own root. Keep the database, files and application secret together when planning backups.',
                )
              }}
            </p>
            <a :href="guide('backup')"
              >{{ t('备份与恢复', 'Backup and restore') }} <ArrowRight
            /></a>
          </div>
          <div>
            <h3>{{ t('对象存储', 'Object storage') }}</h3>
            <p>
              {{
                t(
                  '接入阿里云 OSS 或 S3 后，浏览器可以直传分片。服务端校验权限、签名并合并文件。无法直连时可由服务端中转。',
                  'With OSS or S3, browsers can upload parts directly. StarDrive checks permissions, signs requests and completes the upload. The server can relay files when direct access fails.',
                )
              }}
            </p>
            <a :href="guide('transfer')"
              >{{ t('配置浏览器直传', 'Set up direct transfers') }} <ArrowRight
            /></a>
          </div>
        </div>
      </section>
      <section class="deploy">
        <div>
          <h2>{{ t('在本机试用', 'Try it locally') }}</h2>
          <p>
            {{
              t(
                '使用 Docker Compose 从源码构建。首次启动后，打开',
                'Build from source with Docker Compose. Open',
              )
            }}
            <code>http://127.0.0.1:8080/login/</code>
            {{
              t(
                '，用 StarDrive 目录下 .env 中的安装凭据创建管理员。',
                'and enter the setup token from .env to create the administrator.',
              )
            }}
          </p>
          <p class="caution">
            {{
              t(
                '开发预览阶段，请使用独立实例和测试数据。',
                'Development preview. Use a separate instance and test data.',
              )
            }}
          </p>
          <a :href="guide('docker')">{{ t('Docker 部署', 'Docker guide') }} <ArrowRight /></a>
          <a :href="guide('local')">{{ t('本地运行', 'Run with uv') }} <ArrowRight /></a>
        </div>
        <div class="snippet">
          <div>
            <Terminal /> Shell
            <button @click="copy" aria-live="polite">
              <Check v-if="copied" /><Copy v-else />{{
                failed
                  ? t('请手动复制', 'Select manually')
                  : copied
                    ? t('已复制', 'Copied')
                    : t('复制', 'Copy')
              }}
            </button>
          </div>
          <pre tabindex="0"><code>{{commands}}</code></pre>
        </div>
      </section>
    </main>
    <footer>
      <a class="wordmark" :href="withBase(en ? '/en/' : '/')"
        ><img width="25" height="25" :src="withBase('/logo.png')" alt="" />StarDrive</a
      >
      <nav :aria-label="t('项目资源', 'Project resources')">
        <a :href="guide('index')">{{ t('文档', 'Docs') }}</a
        ><a :href="guide('contributing')">{{ t('贡献指南', 'Contributing') }}</a>
        <a :href="repository">GitHub</a><a :href="repository + '/releases'">Releases</a
        ><a :href="repository + '/issues'">Issues</a
        ><a :href="repository + '/blob/main/LICENSE'"
          >{{ t('MIT 许可证', 'MIT License') }} <ArrowUpRight
        /></a>
      </nav>
    </footer>
  </div>
</template>
