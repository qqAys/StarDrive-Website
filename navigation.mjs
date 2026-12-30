export const repository = 'https://github.com/qqAys/StarDrive'
export const sections = [
  [
    '开始使用',
    'Get started',
    [
      ['index', '项目介绍', 'Introduction'],
      ['start', '快速开始', 'Quick start'],
      ['docker', 'Docker 部署', 'Docker Compose'],
      ['local', '本地运行', 'Run locally'],
      ['setup', '初始化与配置', 'Initial setup'],
    ],
  ],
  [
    '使用指南',
    'Using StarDrive',
    [
      ['files', '文件管理与搜索', 'Browse and search'],
      ['upload', '上传文件与文件夹', 'Upload files and folders'],
      ['preview', '在线预览', 'Preview files'],
      ['share', '下载与分享', 'Download and share'],
      ['collect', '用上传链接收件', 'Collect files'],
      ['admin', '账户与控制台', 'Accounts and console'],
    ],
  ],
  [
    '部署与运维',
    'Operations',
    [
      ['storage', '存储配置', 'Storage profiles'],
      ['transfer', '浏览器直传', 'Direct transfers'],
      ['proxy', '反向代理', 'Reverse proxy'],
      ['backup', '备份与恢复', 'Backup and restore'],
      ['upgrade', '升级与维护', 'Upgrades'],
      ['faq', '常见问题与排障', 'Troubleshooting'],
    ],
  ],
  [
    '参与开发',
    'Development',
    [
      ['architecture', '系统架构', 'Architecture'],
      ['drivers', '存储驱动开发', 'Storage drivers'],
      ['contributing', '贡献指南', 'Contributing'],
      ['changelog', '更新日志', 'Changelog'],
    ],
  ],
]
export const pathFor = (id, en = false) =>
  (en ? '/en' : '') + '/guide/' + (id === 'index' ? '' : id + '.html')
export const entries = sections.flatMap((s) => s[2])
