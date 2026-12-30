import { defineConfig } from 'vitepress'
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { repository, sections, pathFor } from '../../navigation.mjs'
const url = new URL(process.env.SITE_URL || 'https://qqays.github.io/StarDrive-Website/')
if (!url.pathname.endsWith('/')) url.pathname += '/'
const base = url.pathname
const searchLabels = {
  button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
  modal: {
    displayDetails: '显示摘要',
    resetButtonTitle: '清空',
    backButtonTitle: '返回',
    noResultsText: '没有匹配的文档',
    footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
  },
}
function locale(en) {
  const t = (zh, english) => (en ? english : zh)
  const prefix = en ? '/en/' : '/'
  return {
    label: t('简体中文', 'English'),
    lang: t('zh-CN', 'en-US'),
    description: t(
      '面向个人和小团队的自托管文件管理应用。',
      'A self-hosted file manager for individuals and small teams.',
    ),
    themeConfig: {
      nav: [
        { text: t('首页', 'Home'), link: prefix, activeMatch: en ? '^/en/$' : '^/$' },
        {
          text: t('使用文档', 'Docs'),
          link: prefix + 'guide/',
          activeMatch: '^' + prefix + 'guide/(?!changelog)',
        },
        { text: t('更新日志', 'Changelog'), link: pathFor('changelog', en) },
      ],
      sidebar: {
        [prefix + 'guide/']: sections.map(([zh, eng, items]) => ({
          text: t(zh, eng),
          items: items.map(([id, c, e]) => ({ text: t(c, e), link: pathFor(id, en) })),
        })),
      },
      outline: { level: [2, 3], label: t('本页目录', 'On this page') },
      docFooter: { prev: t('上一篇', 'Previous'), next: t('下一篇', 'Next') },
      sidebarMenuLabel: t('文档目录', 'Menu'),
      returnToTopLabel: t('返回顶部', 'Back to top'),
      skipToContentLabel: t('跳到正文', 'Skip to content'),
      langMenuLabel: t('切换语言', 'Languages'),
      notFound: {
        title: t('页面不存在', 'Page not found'),
        quote: t(
          '请检查网址，或搜索文档中的关键词。',
          'Check the URL or search the documentation.',
        ),
        link: prefix,
        linkText: t('返回首页', 'Return home'),
      },
    },
  }
}
export default defineConfig({
  title: 'StarDrive',
  base,
  lang: 'zh-CN',
  locales: { root: locale(false), en: locale(true) },
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: base + 'logo.png' }],
    ['meta', { property: 'og:site_name', content: 'StarDrive' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ],
  themeConfig: {
    logo: { src: '/logo.png', alt: '' },
    socialLinks: [{ icon: 'github', link: repository, ariaLabel: 'GitHub' }],
    search: {
      provider: 'local',
      options: { locales: { root: { translations: searchLabels } }, detailedView: true },
    },
  },
  sitemap: { hostname: url.href },
  transformHead({ pageData }) {
    const path = pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html')
    const en = path.startsWith('en/'),
      rest = path.replace(/^en\//, '')
    const canonical = new URL(path, url).href
    const og = {
      title: pageData.title ? pageData.title + ' | StarDrive' : 'StarDrive',
      url: canonical,
      type: pageData.frontmatter.layout === 'home' ? 'website' : 'article',
      description: pageData.description,
      image: new URL('og-' + (en ? 'en' : 'zh') + '.png', url).href,
      locale: en ? 'en_US' : 'zh_CN',
    }
    return [
      ['link', { rel: 'canonical', href: canonical }],
      ...['zh-CN', 'en', 'x-default'].map((hreflang) => [
        'link',
        {
          rel: 'alternate',
          hreflang,
          href: new URL((hreflang === 'en' ? 'en/' : '') + rest, url).href,
        },
      ]),
      ...Object.entries(og).map(([k, content]) => ['meta', { property: 'og:' + k, content }]),
    ]
  },
  buildEnd({ outDir }) {
    writeFileSync(
      join(outDir, 'robots.txt'),
      'User-agent: *\nAllow: /\nSitemap: ' + url.href + 'sitemap.xml\n',
    )
  },
})
