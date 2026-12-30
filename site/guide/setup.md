---
description: "创建首个管理员，配置数据目录、应用密钥、邮件和注册策略。"
source: docs/OPERATIONS.md
---

# 初始化与配置

## 首次管理员登录

空库启动后访问 `/login/`。当配置了至少 32 个字符的 `STARDRIVE_APP_SETUP_TOKEN` 时，打开首装页，提交安装凭据、自选邮箱、密码和确认密码。可用 `openssl rand -hex 32` 生成凭据，与应用密钥分别保存。密码需至少 8 个字符，包含大小写字母、数字和特殊字符，最多 72 UTF-8 字节。未提供有效安装凭据时页面显示配置指引。

创建完成后返回登录页。使用该账号登录并上传、预览、下载测试文件。完成后移除安装凭据并重启。账号和完成标记一起保存，停用或软删除账号也不会重新开启首装。保留已有实例的账号与密码，旧临时密码仍需登录后改密。

## 常用配置

源码运行读取进程环境与当前目录的 `.env`。仅由进程环境读取的项在表中单独说明。

| 变量 | 用途与默认值 |
| --- | --- |
| `STARDRIVE_APP_SECRET` | 必填，旧名 `APP_SECRET` 兼容。用于会话、链接签名和档案凭据解密。 |
| `STARDIVE_APP_DATA_DIR` | 实际运行目录，变量名少一个 R。仅从进程环境读取，默认项目根下 `app_data`。可使用绝对路径或项目根相对路径。 |
| `FORWARDED_ALLOW_IPS` | 默认 `127.0.0.1`。源码和两份 Compose 均支持，按[可信反向代理](./proxy.md)配置。 |
| `STARDRIVE_APP_HOST`、`STARDRIVE_APP_PORT` | 默认 `0.0.0.0` 和 `8080`。本机试用使用回环地址。 |
| `STARDRIVE_APP_SETUP_TOKEN`、`STARDRIVE_APP_INIT_USER` | 空实例安装凭据和离线恢复的目标邮箱。恢复目标默认 `admin@stardrive.abc`。 |
| `STARDRIVE_APP_ALLOW_REGISTRATION` | 注册策略的初始化默认值，默认开启，随后由控制台管理。未完成首装时关闭注册。 |
| `STARDRIVE_DIRECT_TRANSFER` | 默认开启，允许按存储能力选择[浏览器直传](./transfer.md)。设为 `false` 强制中转。 |
| `STARDRIVE_APP_DEFAULT_USER_QUOTA_BYTES` | 新普通用户默认配额，默认为 10 GiB。 |
| `STARDRIVE_APP_DEFAULT_LANGUAGE`、`STARDRIVE_LOG_LEVEL` | 默认 `en-US` 和 `INFO`。 |
| `STARDRIVE_LOCAL_DB_DSN` | 默认指向数据目录内的 SQLite 文件。覆盖后按实际位置备份数据库及关联文件。 |
| `STARDRIVE_SMTP_HOST`、`STARDRIVE_SMTP_PORT`、`STARDRIVE_SMTP_SENDER` | 密码重置邮件配置。端口默认 587，`STARDRIVE_SMTP_USE_TLS` 默认开启。按需要配置 `STARDRIVE_SMTP_USERNAME` 和 `STARDRIVE_SMTP_PASSWORD`。 |
| `STARDRIVE_PASSWORD_RESET_BASE_URL` | 建议设为用户可访问的 HTTPS 绝对地址。未设置时尝试使用 Service URL。 |
| `STARDRIVE_DEBUG` | 默认关闭，调试输出仅用于隔离环境。 |

## 配置外部地址

在控制台的概览中填写服务 URL。对外开放前检查[代理与上传限制](./proxy.md)。
