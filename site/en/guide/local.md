---
source: docs/OPERATIONS.md
description: "Run StarDrive with Python 3.12 or newer and uv. Install LibreOffice and CJK fonts separately for Office previews."
---

# Run locally

Run StarDrive with Python 3.12 or newer and uv. Install LibreOffice and CJK fonts separately for Office previews.

## Get the source

Install [uv](https://docs.astral.sh/uv/) and use a new checkout.

```sh
git clone https://github.com/qqAys/StarDrive.git
cd StarDrive
cp .env.example .env
openssl rand -hex 32
openssl rand -hex 32
```

Set `STARDRIVE_APP_SECRET` and `STARDRIVE_APP_SETUP_TOKEN` in `.env` with the two independent outputs, in that order.

## Start on loopback

```sh
uv sync --locked
uv run --locked pybabel compile -d app/locales
STARDRIVE_APP_HOST=127.0.0.1 uv run --locked -m app.main
```

Open `http://127.0.0.1:8080/login/`. After [setup](./setup.md), remove the setup token and restart with the last command.

## Isolate a test instance

Before starting, export `STARDIVE_APP_DATA_DIR` with a new directory path in the process environment. The spelling omits the second R. Keep the same directory and application secret for subsequent runs. Check for a custom database DSN before using an existing shell.
