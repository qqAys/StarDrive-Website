---
description: "配置 Docker Compose、镜像版本、端口映射和持久化数据卷。"
source: docs/OPERATIONS.md
---

# Docker 部署

::: warning 开发预览
请使用独立实例和测试数据，避免在生产环境中存储重要或敏感数据。本文档对应源码 [1e61264](https://github.com/qqAys/StarDrive/commit/1e61264ba9e29aa398bf9899311dfc2fdde5b880)，部分功能尚未进入发布镜像。
:::

## 准备环境

```sh
git clone https://github.com/qqAys/StarDrive.git
cd StarDrive
cp .env.example .env
openssl rand -hex 32
openssl rand -hex 32
```

在新克隆的目录里操作。把两次输出分别写入 `.env` 的 `STARDRIVE_APP_SECRET` 和 `STARDRIVE_APP_SETUP_TOKEN`。保留前者，完成首装后移除后者。

## 构建与镜像选择

自建镜像的 Compose 只绑定宿主机回环地址。

```sh
docker compose -f docker-compose.build.yml up --build
```

通过[版本标签工作流](https://github.com/qqAys/StarDrive/blob/1e61264ba9e29aa398bf9899311dfc2fdde5b880/docs/AI_MAINTENANCE.md#发布一个版本)发布的新镜像同时提供 `linux/amd64` 和 `linux/arm64`。可选 `docker.io/qqays/stardrive` 或 `ghcr.io/qqays/stardrive`，两个仓库使用同一个版本号（不含 Git 标签前缀 `v`），Docker 拉取时自动选择架构。旧版本支持的平台以各自的 Release 为准。

默认 Compose 使用 `qqays/stardrive:latest`，将 8080 端口映射到宿主机所有接口。启动前按部署范围调整端口绑定和[镜像标签](https://github.com/qqAys/StarDrive/releases)，需要可复现时固定版本或摘要。

```sh
docker compose up -d
```

两份 Compose 都将宿主机 `./app_data` 映射到 `/opt/stardrive/app_data`，将应用密钥、安装凭据和可信反代地址传入容器。使用 HTTPS 反代时，先[配置可信反向代理](./proxy.md)，再进行首装。其他设置需在 Compose 的 `environment` 中显式添加。使用独立数据卷，确认容器可写。

## 检查服务

打开 `http://127.0.0.1:8080/api/healthz` 检查进程，再访问 `/login/` [创建管理员](./setup.md)。完成后移除安装凭据，按原文件重建服务。
