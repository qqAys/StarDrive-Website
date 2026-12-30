import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { posix } from 'node:path'
import { revision } from '../upstream.mjs'
import { entries, repository } from '../navigation.mjs'

const git = (...args) =>
  execFileSync('git', ['-C', process.env.STARDRIVE_SRC || '../StarDrive', ...args], {
    encoding: 'utf8',
  }).trim()
const ref =
  process.argv[2] && process.argv[2] !== '--check'
    ? git('rev-parse', '--verify', process.argv[2] + '^{commit}')
    : revision
const read = (file) => git('show', ref + ':' + file)
const u = 'docs/USER_GUIDE.md',
  o = 'docs/OPERATIONS.md',
  a = 'docs/ARCHITECTURE.md',
  r = 'README.md'
const source = '[' + ref.slice(0, 7) + '](' + repository + '/commit/' + ref + ')'
const warning =
  '::: warning 开发预览\n请使用独立实例和测试数据，避免在生产环境中存储重要或敏感数据。本文档对应源码 ' +
  source +
  '，部分功能尚未进入发布镜像。\n:::'
const shot = (name) => '<Shot scene="' + name + '" />'
function part(file, start, stop) {
  const md = read(file)
  const at = (h) => {
    const n = md.search(new RegExp('^#{1,3} ' + h + '$', 'm'))
    if (n === -1) throw Error(file + ' missing ' + h)
    return n
  }
  const text = md.slice(start ? at(start) : 0, stop ? at(stop) : undefined).trim()
  if (!text) throw Error(start)
  return text
}
const ops = (...h) => part(o, ...h)
const use = (...h) => part(u, ...h)
const whole = (file) => read(file).split('\n').slice(1).join('\n').trim()
const common = read(r).split('```sh')[1].split('```')[0].trim().replace(/^   /gm, '')
const clone =
  '```sh\n' +
  common +
  '\n```\n\n在新克隆的目录里操作。把两次输出分别写入 `.env` 的 `STARDRIVE_APP_SECRET` 和 `STARDRIVE_APP_SETUP_TOKEN`。保留前者，完成首装后移除后者。'
const pages = {
  index: [
    r,
    read(r).split('\n').slice(2, 5).join('\n'),
    warning,
    shot('files'),
    '## 从哪里开始',
    '- [第一次安装](./start.md) 可从本机或 Docker 启动。\n- 已有账号可以先看[文件管理与搜索](./files.md)、[上传](./upload.md)和[分享](./share.md)。\n- 管理员可查阅[存储配置](./storage.md)、[反向代理](./proxy.md)和[恢复流程](./backup.md)。\n- 开发者可从[架构](./architecture.md)进入驱动与服务代码。',
  ],
  start: [
    r,
    warning,
    '## 选择运行方式',
    '有 Docker 和 Compose 时，可从源码构建镜像，镜像内含 Office 预览所需的 LibreOffice 和中文字体。要直接调试 Python 代码，请选[本地运行](./local.md)。',
    '## 准备配置',
    clone,
    '## 从源码构建',
    '```sh\ndocker compose -f docker-compose.build.yml up -d --build\n```',
    '服务只绑定本机的 8080 端口。通过 HTTPS 访问时先配置[可信代理](./proxy.md)。',
    '## 创建管理员',
    ops('首次管理员登录', '分享记录升级')
      .split('\n')
      .slice(1)
      .join('\n')
      .replace('访问 `/login/`', '访问 `http://127.0.0.1:8080/login/`'),
    '修改 `.env` 后，用同一份 Compose 文件重新创建容器。',
    '```sh\ndocker compose -f docker-compose.build.yml up -d --force-recreate stardrive\n```',
    '查看[预构建镜像与持久化](./docker.md)或[排查安装问题](./faq.md)。',
  ],
  docker: [
    o,
    warning,
    '## 准备环境',
    clone,
    ops('Docker 部署', '首次管理员登录'),
    '## 检查服务',
    '打开 `http://127.0.0.1:8080/api/healthz` 检查进程，再访问 `/login/` [创建管理员](./setup.md)。完成后移除安装凭据，按原文件重建服务。',
  ],
  local: [
    o,
    '需要 Python 3.12 或更高版本和 [uv](https://docs.astral.sh/uv/)。本机的 Office 预览另需 LibreOffice 和中文字体。',
    '## 准备源码',
    clone,
    '## 启动',
    '```sh\n' + read(r).split('```sh')[2].split('```')[0].trim().replace(/^   /gm, '') + '\n```',
    '打开 `http://127.0.0.1:8080/login/` [完成首装](./setup.md)。修改配置后按 Ctrl+C 停止进程，再执行最后一行。',
    ops('本机隔离部署', 'Docker 部署'),
  ],
  setup: [
    o,
    ops('首次管理员登录', '分享记录升级'),
    ops('常用配置', '存储档案'),
    '## 配置外部地址',
    '在控制台的概览中填写服务 URL。对外开放前检查[代理与上传限制](./proxy.md)。',
  ],
  files: [
    u,
    shot('files'),
    use('浏览与整理文件', '上传文件和文件夹'),
    use('浏览大目录', '预览文件'),
  ],
  upload: [
    u,
    shot('upload'),
    use('上传文件和文件夹', '浏览大目录'),
    ops('本地上传与故障恢复', '备份与恢复'),
  ],
  preview: [u, shot('preview'), use('预览文件', '用上传链接接收文件')],
  share: [u, shot('share'), use('下载与分享', '账户与控制台')],
  collect: [
    u,
    '此功能在开发分支中提供。使用发布镜像前请核对[更新日志](./changelog.md)。',
    use('用上传链接接收文件', '下载与分享'),
  ],
  admin: [u, use('登录与账号', '浏览与整理文件'), use('账户与控制台')],
  storage: [
    o,
    shot('storage'),
    ops('存储档案', '网页上传参数'),
    ops('阿里云 OSS', '本地上传与故障恢复'),
  ],
  transfer: [
    o,
    '<Diagram flow />',
    ops('浏览器直传', '阿里云 OSS'),
    ops('网页上传参数', '浏览器直传'),
  ],
  proxy: [o, ops('可信反向代理', '常用配置')],
  backup: [o, ops('备份与恢复', '排障'), ops('管理员密码恢复', '管理员交接')],
  upgrade: [
    o,
    '## 升级前后',
    '先停服并[备份](./backup.md)。用备份副本和原密钥验证目标版本的启动迁移，核对档案、登录、文件摘要和链接权限。升级时保留原数据卷和端口绑定。',
    '从源码构建时，切换到已核对的版本后按[部署说明](./docker.md)重新构建。使用预构建镜像时，先把 Compose 中的镜像标签固定到目标版本，再执行以下命令。',
    '```sh\ndocker compose pull stardrive\ndocker compose up -d stardrive\n```',
    ops('分享记录升级', '管理员密码恢复'),
    ops('管理员交接', '对外访问与分享地址'),
  ],
  faq: [
    o,
    '## 为什么找不到上传链接？',
    '先对照[更新日志](./changelog.md)核对镜像版本。上传链接需要在文件夹上创建，并由管理员配置服务 URL。',
    ops('排障'),
  ],
  architecture: [
    a,
    whole(a)
      .replace(/```mermaid[\s\S]*?```/, '<Diagram />\n\n## 组件职责')
      .replace('现有链接没有独立的后端绑定', '切换后需重新检查分享链接，上传链接绑定创建时的档案'),
  ],
  drivers: ['docs/DRIVER_DEVELOPMENT.md', whole('docs/DRIVER_DEVELOPMENT.md')],
  contributing: ['CONTRIBUTING.md', whole('CONTRIBUTING.md')],
  changelog: ['CHANGELOG.md', whole('CHANGELOG.md')],
}
const routes = {
  'README.md': 'index',
  'README.md#快速开始': 'start',
  [u]: 'files',
  [o]: 'setup',
  [a]: 'architecture',
  'CONTRIBUTING.md': 'contributing',
  'CHANGELOG.md': 'changelog',
  'docs/DRIVER_DEVELOPMENT.md': 'drivers',
}
for (const [anchor, id] of Object.entries({
  存储档案: 'storage',
  浏览器直传: 'transfer',
  可信反向代理: 'proxy',
  对外访问与分享地址: 'proxy',
  首次管理员登录: 'setup',
}))
  routes[o + '#' + anchor] = id
for (const [anchor, id] of Object.entries({
  预览文件: 'preview',
  浏览与整理文件: 'files',
  上传文件和文件夹: 'upload',
  用上传链接接收文件: 'collect',
}))
  routes[u + '#' + anchor] = id
function save(path, body) {
  if (process.argv.includes('--check')) {
    if (readFileSync(path, 'utf8') !== body) throw Error('Out of sync: ' + path)
  } else writeFileSync(path, body)
}
for (const [id, title] of entries) {
  const [file, ...blocks] = pages[id]
  const subheads = {
    'Docker 部署': '构建与镜像选择',
    下载与分享: '站内下载和外部访问',
    账户与控制台: '管理全站链接与存储',
    备份与恢复: '停服、备份和恢复演练',
    浏览器直传: '配置存储域名与权限',
    上传文件和文件夹: '选择文件并核对路径',
  }
  const body = blocks
    .join('\n\n')
    .replace(/^### /gm, '## ')
    .replace(/^## (.+)$/gm, (raw, h) => (subheads[h] ? '## ' + subheads[h] : raw))
    .replace(
      '在仓库根目录将 `.env.example` 复制为 `.env`，填写稳定的应用密钥和本次空实例的安装凭据。',
      '',
    )
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\]\(([^)]+)\)/g, (raw, link) => {
      if (link.startsWith('http') || link.startsWith('./')) return raw
      const path = link.startsWith('#') ? file + link : posix.join(posix.dirname(file), link)
      if (routes[path]) return '](./' + routes[path] + '.md)'
      return '](' + repository + (path.endsWith('/') ? '/tree/' : '/blob/') + ref + '/' + path + ')'
    })
  const desc = {
    index: '面向个人和小团队的自托管文件管理应用。了解文件工作区、对象存储和分享方式。',
    start: '从源码构建 Docker 镜像，在本机创建管理员并验证上传和下载。',
    docker: '配置 Docker Compose、镜像版本、端口映射和持久化数据卷。',
    local: '用 uv 安装锁定依赖，编译翻译并启动本地实例。',
    setup: '创建首个管理员，配置数据目录、应用密钥、邮件和注册策略。',
    files: '切换列表和网格，使用快捷键、组合筛选和递归搜索整理文件。',
    upload: '选择、拖放和上传文件夹，处理同名文件并重试未完成项。',
    preview: '预览图片、文档和代码，缩放图片并在文本中查找内容。',
    share: '下载和打包文件，管理分享次数、有效期与访客在线预览。',
    collect: '用文件夹上传链接收件，设置访问码、匿名上传和打开次数。',
    admin: '管理个人账户、全站链接、存储档案与实例外观。',
    storage: '新建、测试和切换本地磁盘、阿里云 OSS 和 S3 存储档案。',
    transfer: '配置对象存储跨域访问、分片上传和服务端中转。',
    proxy: '配置可信代理来源、Nginx 转发头、WebSocket 和上传限制。',
    backup: '备份数据库、应用密钥和文件，验证恢复并找回管理员账号。',
    upgrade: '验证数据库迁移和链接权限，更新镜像或恢复兼容备份。',
    faq: '排查首装、代理、链接、邮件、上传和预览问题。',
    architecture: '了解 NiceGUI、FastAPI、SQLite、存储驱动与单实例约束。',
    drivers: '从示例开始，开发和测试原生存储驱动及直传能力。',
    contributing: '配置开发环境，运行检查，更新翻译并提交变更。',
    changelog: '查看 StarDrive 各版本的改动和开发分支尚未发布的功能。',
  }[id]
  save(
    'site/guide/' + id + '.md',
    '---\ndescription: ' +
      JSON.stringify(desc || 'StarDrive ' + title) +
      '\nsource: ' +
      file +
      '\n---\n\n# ' +
      title +
      '\n\n' +
      body.trim() +
      '\n',
  )
}
save('upstream.mjs', "export const revision = '" + ref + "'\n")
console.log('Checked ' + entries.length + ' chapters against ' + ref)
