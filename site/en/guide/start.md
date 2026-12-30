---
source: README.md
description: "Build a local instance from source with Docker Compose and create your first administrator."
---

# Quick start

Build a local instance from source with Docker Compose and create your first administrator.

::: warning Development preview
Use a fresh directory and test files. Released images may lag behind this guide. For a Python setup, see [Run locally](./local.md).
:::

## Prepare the environment

Install Git, OpenSSL and Docker with Compose. In a new directory run

```sh
git clone https://github.com/qqAys/StarDrive.git
cd StarDrive
cp .env.example .env
openssl rand -hex 32
openssl rand -hex 32
```

Put the first value in `STARDRIVE_APP_SECRET` and the second in `STARDRIVE_APP_SETUP_TOKEN` in `.env`. Keep the application secret stable across restarts and restores. Keep both values private.

## Build and start

```sh
docker compose -f docker-compose.build.yml up -d --build
```

This binds port 8080 to loopback. For HTTPS, configure the [trusted proxy](./proxy.md) before first use.

## Create the administrator

Open `http://127.0.0.1:8080/login/`. Enter the setup token, your email and a password twice. Sign in with that email. Upload a test file, preview it and compare the downloaded bytes with the original.

Remove `STARDRIVE_APP_SETUP_TOKEN` from `.env` and recreate the service.

```sh
docker compose -f docker-compose.build.yml up -d --force-recreate stardrive
```

If the setup form does not appear, check the [installation requirements](./setup.md) and [troubleshooting guide](./faq.md).
