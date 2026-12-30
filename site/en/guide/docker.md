---
source: docs/OPERATIONS.md
description: "Choose between building the current source and running a published container image."
---

# Docker Compose

Choose between building the current source and running a published container image.

## Build from source

Prepare `.env` using the [quick start](./start.md). Use the same Compose file for later operations. The build includes LibreOffice and Noto CJK fonts for Office previews.

```sh
docker compose -f docker-compose.build.yml up -d --build
docker compose -f docker-compose.build.yml ps
```

Visit `http://127.0.0.1:8080/api/healthz` and then `http://127.0.0.1:8080/login/`. Complete [initial setup](./setup.md).

## Published images

The default `docker-compose.yml` uses `qqays/stardrive:latest` and publishes port 8080 on **all interfaces**. Change the mapping to `127.0.0.1:8080:8080` for local use. Pick a [release](https://github.com/qqAys/StarDrive/releases) and pin its image tag or digest before starting.

```sh
docker compose up -d
```

Current releases publish Linux amd64 and arm64 images at `docker.io/qqays/stardrive` and `ghcr.io/qqays/stardrive`. Image tags omit the leading `v`. Check older releases individually.

## Persistent state

Both files mount `./app_data` at `/opt/stardrive/app_data`. Keep it writable and use a dedicated volume. Only variables declared in the service environment pass through from `.env`. Recreate the service after changing them. [Back up](./backup.md) the database, files and secret before changing versions.
