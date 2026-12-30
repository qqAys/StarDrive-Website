---
source: docs/OPERATIONS.md
description: "Use the symptom to identify whether to check installation, network paths or storage."
---

# Troubleshooting

Use the symptom to identify whether to check installation, network paths or storage.

## Setup and login

- **Health check succeeds but login fails.** Inspect startup logs, the application secret, data directory permissions and schema. The health endpoint tests HTTP liveness.
- **No setup form.** Verify a fresh database and a setup token of at least 32 characters.
- **Protocol mismatch.** Check the proxy peer and `X-Forwarded-Proto`. For origin errors preserve Host and the external port. [Proxy example](./proxy.md).
- **Expired session.** Enable cookies, close duplicate tabs and submit a fresh form within 30 minutes. Verify system time and the stable secret.
- **No reset email.** Verify SMTP, sender permissions, TLS and the external base URL.

## Files and links

- **Missing upload links.** Check [release status](./changelog.md) and open a folder menu. Set Service URL before creating external links.
- **Empty space after switching.** Confirm the account, active profile, bucket and prefix. Switch back if necessary.
- **Office preview fails.** Check LibreOffice, CJK fonts, temporary space and conversion logs.
- **Upload stalls.** Check WebSockets, body limits and proxy timeouts. Compare a loopback upload. For direct paths check [CORS](./transfer.md) and try relay.
