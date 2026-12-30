---
source: docs/OPERATIONS.md
description: "Test upgrades on an isolated backup before starting the new version with the original data."
---

# Upgrades

Test upgrades on an isolated backup before starting the new version with the original data.

## Update the service

Read the [changelog](./changelog.md). Stop transfers, record the version, and [back up](./backup.md). Preserve volume paths, network bindings and the application secret. For a source build, check out the reviewed version and rebuild with the [original Compose file](./docker.md).

For a published image, pin the target tag in the default Compose file first.

```sh
docker compose pull stardrive
docker compose up -d stardrive
```

Check migration logs, sign-in, file digests, downloads and link restrictions. Inspect the schema revision with the actual database path.

```sh
sqlite3 -readonly "$DB_PATH" 'SELECT version_num FROM alembic_version;'
```

## Link migrations

Revision `0004_share_controls` adds enablement, anonymity, open count and limit to existing shares. They start enabled, with the sender visible and no limit. Previous links, access codes and expiry survive.

Revision `0005_upload_links` adds upload records and the owner index. Keep files submitted since the backup. Never drop the table to downgrade while upload links exist.

## Rollback

Restore the old version together with its compatible backup. Older releases may ignore newer access restrictions. Reconcile deletions, disabled links and submissions before reopening access.
