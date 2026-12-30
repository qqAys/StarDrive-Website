# StarDrive Website

[官网](https://qqays.github.io/StarDrive-Website/) · [使用文档](https://qqays.github.io/StarDrive-Website/guide/) · [English](https://qqays.github.io/StarDrive-Website/en/) · [应用源码](https://github.com/qqAys/StarDrive)

本仓库独立维护 StarDrive 的中英文官网。站点使用 VitePress、Vue、Lucide SVG 和系统字体，搜索索引在构建时生成。浏览文档不依赖应用实例或第三方搜索服务。StarDrive 仍在开发预览阶段，试用请使用独立环境与测试文件。

## 本地开发

使用 Node.js 24 和 npm。在本仓库根目录执行以下命令。构建使用已提交的文档和图片，无需检出应用源码。

```sh
npm ci
npm run dev
```

- `site/.vitepress/theme/` 包含首页、外观选择、架构图和截图查看器。
- `navigation.mjs` 定义中英文路径和章节顺序。新增页面时保持两种语言的文件名一致。
- `site/guide/` 由脚本生成。英文指南在 `site/en/guide/` 中维护，英文更新日志摘录每版要点。
- `site/public/` 包含原项目 Logo、[资源来源](site/public/logo-source.txt)、产品截图与社交预览图。

## 构建与验证

```sh
npx playwright install chromium
npm run build
npm test
npm test -- --external
npm run preview -- --port 4199
```

另开终端执行以下命令。重新构建后重启预览进程，防止旧资源索引干扰测试。

```sh
npm run browser
npm run browser -- --review
TEST_URL=https://qqays.github.io/StarDrive-Website/ SCREEN_DIR=artifacts/live npm run browser
```

`npm test` 检查静态页面、锚点、资源、规范网址和站点地图。外链检查额外需要 curl 和外网。浏览器测试覆盖手机、平板和桌面尺寸、主题、放大、代码复制、导航、搜索与 axe 检查。`--review` 为全部文档保存桌面和手机长截图，默认输出至 `artifacts/review/`。使用 Chromium 模拟视口，发布前应人工审阅。修改工作流后运行 `actionlint`。

## 同步上游

默认应用目录为同级的 `../StarDrive`，也可设置 `STARDRIVE_SRC`。同步只从 Git 对象读取已提交文件。项目使用 `upstream.mjs` 固定经核对的提交，避免上游合并后未经审阅就发布英文旧说明或新的部署命令。

```sh
git -C ../StarDrive fetch origin main
npm run sync -- origin/main
git diff -- upstream.mjs site/guide
npm run sync -- --check
```

1. 检查上游 README、用户指南、运维、架构、驱动、贡献指南和更新日志的变更，以及相应代码、Compose 和配置默认值。标题变化导致提取失败时，调整 `scripts/sync.mjs` 的章节映射。中文补充说明也在该脚本内维护。
2. 按中文差异更新英文指南、首页和图示，区分开发分支与发布镜像。涉及界面变更时重新采图。
3. 运行构建和浏览器测试。提交上游版本、生成页面和英文变更。CI 从公开仓库获取锁定提交并重新比对中文页面。

## 重新采图与 Docker 验证

使用 macOS 或 Linux，安装 Git、tar、uv、Python 3.12 和 Chromium。Docker 专项还需 Docker Compose。确保 18087 和 8080 端口空闲。

```sh
npm run capture
npm run capture -- --docker
```

脚本将固定提交导出到临时目录，使用随机密钥、一次性安装凭据、独立 SQLite 和合成数据。Playwright 通过正常首装和登录入口操作应用。演示目录里的插画由 `scripts/demo.mjs` 生成，截图直接来自运行中的应用，Sharp 负责 WebP 编码及 OG 裁剪。存储表单不填写密钥，不连接真实云存储。Docker 模式使用原仓库的 `docker-compose.build.yml` 构建、上传、下载并逐字节比对，随后移除测试容器和临时目录。

## 发布与自定义域名

在 GitHub Pages 中选择 GitHub Actions。向 `main` 推送后，工作流检查文档、构建、验证链接、运行浏览器测试，并将 `site/.vitepress/dist` 作为 Pages 制品部署。PR 只运行检查。工作流也可手动触发。构建任务只有仓库读取权限，部署权限仅分配给部署任务。

默认网址为 `https://qqays.github.io/StarDrive-Website/`。绑定新域名时，在 Pages 设置中配置域名及对应 DNS，将仓库 Actions 变量 `SITE_URL` 设为带协议和结尾斜杠的完整网址，再运行发布流程。路径、站点地图、robots.txt、规范地址与 OG 链接会一起更新。项目站的 robots.txt 位于子路径，爬虫使用的域名根路径文件由域名所有者维护。

## 许可

遵循 [MIT](LICENSE)。应用文档和品牌图标来自 [qqAys/StarDrive](https://github.com/qqAys/StarDrive)。
