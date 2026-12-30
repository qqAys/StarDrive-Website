---
description: "用 uv 安装锁定依赖，编译翻译并启动本地实例。"
source: docs/OPERATIONS.md
---

# 本地运行

需要 Python 3.12 或更高版本和 [uv](https://docs.astral.sh/uv/)。本机的 Office 预览另需 LibreOffice 和中文字体。

## 准备源码

```sh
git clone https://github.com/qqAys/StarDrive.git
cd StarDrive
cp .env.example .env
openssl rand -hex 32
openssl rand -hex 32
```

在新克隆的目录里操作。把两次输出分别写入 `.env` 的 `STARDRIVE_APP_SECRET` 和 `STARDRIVE_APP_SETUP_TOKEN`。保留前者，完成首装后移除后者。

## 启动

```sh
uv sync --locked
uv run --locked pybabel compile -d app/locales
STARDRIVE_APP_HOST=127.0.0.1 uv run --locked -m app.main
```

打开 `http://127.0.0.1:8080/login/` [完成首装](./setup.md)。修改配置后按 Ctrl+C 停止进程，再执行最后一行。

## 本机隔离部署

源码安装见[快速开始](./start.md)。若要运行一次性测试，从项目根目录安装依赖并编译翻译，再启动应用。

```sh
uv sync --locked
uv run --locked pybabel compile -d app/locales
STARDIVE_APP_DATA_DIR="$(mktemp -d)" \
STARDRIVE_APP_SECRET="$(openssl rand -hex 32)" \
STARDRIVE_APP_HOST=127.0.0.1 STARDRIVE_APP_PORT=8080 \
uv run --locked -m app.main
```

要在空库创建管理员，先生成并在启动环境中设置单独的 `STARDRIVE_APP_SETUP_TOKEN`。用于后续重启或备份还原的实例应持续保存同一个应用密钥和数据目录。隔离数据目录由进程环境读取。
