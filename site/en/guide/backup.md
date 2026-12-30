---
source: docs/OPERATIONS.md
description: "A complete recovery needs the original application secret, database, persistent state and file contents."
---

# Backup and restore

A complete recovery needs the original application secret, database, persistent state and file contents.

## Take a consistent backup

1. Stop writes and the service. Record the version or image digest, actual SQLite location, active profile and remote prefix.
2. Back up the data volume, SQLite and companion files, any separate database directory, local files and NiceGUI state together.
3. Keep the application secret secure and separate. Version or back up the actual bucket independently. Protect the installation completion marker.

## Rehearse recovery

Use an isolated copy and the original key to start the previous version. Check login, profile, counts and sample file digests. Run the new version on a copy and verify again. Startup runs Alembic migrations. Some unversioned databases may be rejected.

Rollback requires the matching old application and backup. Preserve later accounts and submissions separately. Reconcile revoked links and incompatible `MIXED` download records before reopening.

## Recover an administrator

Stop the instance and back it up. Set `STARDRIVE_APP_INIT_USER` to an existing enabled administrator email. In a private interactive terminal use the same version, configuration and data directory.

```sh
uv run --locked -m app.recover_initial_admin
```

For containers use the same image and volume with an interactive terminal. The command revokes old sessions and reset links and prints a temporary password once. Change it in the browser. If there is no eligible account, recover from backup.
