---
source: docs/OPERATIONS.md
description: "A new database needs a one-time setup token. Existing accounts continue to use their current passwords."
---

# Initial setup

A new database needs a one-time setup token. Existing accounts continue to use their current passwords.

## First sign-in

Set `STARDRIVE_APP_SETUP_TOKEN` to at least 32 characters. Use a different random value for `STARDRIVE_APP_SECRET`. Open `/login/` and enter the token and your email. Use at least eight characters with uppercase, lowercase, a digit and a special character, up to 72 UTF-8 bytes.

Sign in and test an upload and download. Remove the setup token and restart. Disabling or deleting an account does not reopen setup. For lost credentials see [administrator recovery](./backup.md).

## Configuration reference

Source installations read the process environment and `.env`. Compose requires explicit environment mappings.

| Variable | Effect |
| --- | --- |
| `STARDRIVE_APP_SECRET` | Required for sessions, signed links and encrypted profile credentials. Preserve it. |
| `STARDIVE_APP_DATA_DIR` | Process environment only. Defaults to `app_data` under the project root. The spelling is intentional. |
| `STARDRIVE_LOCAL_DB_DSN` | Defaults to SQLite in the data directory. Include custom locations in backups. |
| `STARDRIVE_APP_HOST`, `STARDRIVE_APP_PORT` | Defaults are `0.0.0.0` and `8080`. Bind to loopback for local tests. |
| `STARDRIVE_APP_ALLOW_REGISTRATION` | Seeds registration policy. Defaults to true after setup. Manage it in the console thereafter. |
| `STARDRIVE_APP_DEFAULT_USER_QUOTA_BYTES` | Default quota for new regular accounts, 10 GiB. |
| `STARDRIVE_APP_DEFAULT_LANGUAGE`, `STARDRIVE_LOG_LEVEL` | Default to `en-US` and `INFO`. |
| `STARDRIVE_DEBUG` | Off by default. Use only in isolation. |
| `FORWARDED_ALLOW_IPS` | Defaults to `127.0.0.1`. Configure the [direct proxy peer](./proxy.md). |
| `STARDRIVE_DIRECT_TRANSFER` | Defaults to true. See [transfer settings](./transfer.md). |

## Email and external links

Set **Service URL** in **Console → Overview** to the full address recipients can reach. For password resets set `STARDRIVE_SMTP_HOST`, `STARDRIVE_SMTP_SENDER` and, if needed, `STARDRIVE_SMTP_USERNAME` and `STARDRIVE_SMTP_PASSWORD`. `STARDRIVE_SMTP_PORT` defaults to 587 and `STARDRIVE_SMTP_USE_TLS` to true. Set `STARDRIVE_PASSWORD_RESET_BASE_URL` to an accessible HTTPS address or check the Service URL fallback.
