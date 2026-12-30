---
description: "从源码构建 Docker 镜像，在本机创建管理员并验证上传和下载。"
source: README.md
---

# 快速开始

::: warning 开发预览
请使用独立实例和测试数据，避免在生产环境中存储重要或敏感数据。本文档对应源码 [1e61264](https://github.com/qqAys/StarDrive/commit/1e61264ba9e29aa398bf9899311dfc2fdde5b880)，部分功能尚未进入发布镜像。
:::

## 选择运行方式

有 Docker 和 Compose 时，可从源码构建镜像，镜像内含 Office 预览所需的 LibreOffice 和中文字体。要直接调试 Python 代码，请选[本地运行](./local.md)。

## 准备配置

```sh
git clone https://github.com/qqAys/StarDrive.git
cd StarDrive
cp .env.example .env
openssl rand -hex 32
openssl rand -hex 32
```

在新克隆的目录里操作。把两次输出分别写入 `.env` 的 `STARDRIVE_APP_SECRET` 和 `STARDRIVE_APP_SETUP_TOKEN`。保留前者，完成首装后移除后者。

## 从源码构建

```sh
docker compose -f docker-compose.build.yml up -d --build
```

服务只绑定本机的 8080 端口。通过 HTTPS 访问时先配置[可信代理](./proxy.md)。

## 创建管理员

空库启动后访问 `http://127.0.0.1:8080/login/`。当配置了至少 32 个字符的 `STARDRIVE_APP_SETUP_TOKEN` 时，打开首装页，提交安装凭据、自选邮箱、密码和确认密码。可用 `openssl rand -hex 32` 生成凭据，与应用密钥分别保存。密码需至少 8 个字符，包含大小写字母、数字和特殊字符，最多 72 UTF-8 字节。未提供有效安装凭据时页面显示配置指引。

创建完成后返回登录页。使用该账号登录并上传、预览、下载测试文件。完成后移除安装凭据并重启。账号和完成标记一起保存，停用或软删除账号也不会重新开启首装。保留已有实例的账号与密码，旧临时密码仍需登录后改密。

修改 `.env` 后，用同一份 Compose 文件重新创建容器。

```sh
docker compose -f docker-compose.build.yml up -d --force-recreate stardrive
```

查看[预构建镜像与持久化](./docker.md)或[排查安装问题](./faq.md)。
