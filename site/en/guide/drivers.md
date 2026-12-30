---
source: docs/DRIVER_DEVELOPMENT.md
description: "A driver supplies a provider, configuration schema and backend. Drivers ship with the application and register explicitly."
---

# Storage drivers

A driver supplies a provider, configuration schema and backend. Drivers ship with the application and register explicitly.

## Start with the sample

See the [in-memory example](https://github.com/qqAys/StarDrive/blob/main/tests/storage/synthetic.py). Use it only with small synthetic inputs. Run the existing storage suite in a disposable checkout.

```sh
uv sync --locked --all-groups
uv run --locked pytest tests/storage tests/test_storage_provider_compatibility.py
uv run --locked pytest tests/test_hybrid_transfer.py tests/test_upload_queue.py
```

## Register the provider

Implement `backend.py` and `provider.py` under `app/storage/drivers/<driver_name>/`. Keep vendor SDKs and error mapping there. Add the provider in `app/storage/builtin.py` without changing the default order. Registration must be offline.

Use a stable case-sensitive ID matching the backend name. Begin with a letter and use at most 32 letters, digits, underscores or hyphens. Build localized fields in `schema()`. Validate public and secret values during save and decode. Mark secrets sensitive and exclude them from model representations and logs.

## Isolation and streaming

Build a fresh backend for the authenticated user. Reject escaping paths, symlinks and out-of-root responses. Keep directory markers, Unicode names and empty files distinct. Close iterators on cancellation. Raise storage errors on stalled pagination.

Consume asynchronous byte streams for upload. Publish only after success. Preserve existing files on interruption. Stream ranges from zero-based offsets and close response bodies even on early exit. Move by copying before deleting.

## Optional direct transfer

Advertise multipart upload or signed download independently via `StorageCapabilities`. Sign a single part of a specified size or a short-lived GET for one object. Leave session checks, quota, conflicts and completion to the application.

Extend the driver fixture in `tests/storage/test_contracts.py`. Test two users, ranges, interrupted writes, cleanup, search and pagination. Report simulated and live-service results separately.
