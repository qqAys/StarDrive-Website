---
description: "面向个人和小团队的自托管文件管理应用。了解文件工作区、对象存储和分享方式。"
source: README.md
---

# 项目介绍

StarDrive 是面向个人和小团队的自托管文件管理应用。通过浏览器[上传文件和文件夹](./upload.md)，整理、搜索、预览和分享文件，也可用[上传链接](./collect.md)接收文件。单实例使用 SQLite，可在本地磁盘、阿里云 OSS 和 S3 兼容存储档案之间切换。

OSS 和 S3 支持[浏览器直传](./transfer.md)。服务端负责权限、签名和合并，文件内容可直接在浏览器和对象存储之间传输，减少 VPS 的带宽与临时磁盘占用。无法直连时保留服务端中转。

::: warning 开发预览
请使用独立实例和测试数据，避免在生产环境中存储重要或敏感数据。本文档对应源码 [1e61264](https://github.com/qqAys/StarDrive/commit/1e61264ba9e29aa398bf9899311dfc2fdde5b880)，部分功能尚未进入发布镜像。
:::

<Shot scene="files" />

## 从哪里开始

- [第一次安装](./start.md) 可从本机或 Docker 启动。
- 已有账号可以先看[文件管理与搜索](./files.md)、[上传](./upload.md)和[分享](./share.md)。
- 管理员可查阅[存储配置](./storage.md)、[反向代理](./proxy.md)和[恢复流程](./backup.md)。
- 开发者可从[架构](./architecture.md)进入驱动与服务代码。
