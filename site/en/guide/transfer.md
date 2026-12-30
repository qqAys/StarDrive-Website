---
source: docs/OPERATIONS.md
description: "For OSS and S3, signed multipart uploads and signed-in single-file downloads can bypass the application server for file contents."
---

# Direct transfers

For OSS and S3, signed multipart uploads and signed-in single-file downloads can bypass the application server for file contents.

<Diagram flow />

## Configure the bucket

1. Provide a separate HTTPS origin reachable by the browser. If using a content security policy, include the actual object host in `connect-src`.
2. Restrict bucket CORS to the site origin including scheme and non-default port. Allow `PUT`, `GET`, `Range` and `Content-Type`. Expose `Content-Disposition` and permit preflight requests. Keep the bucket private.
3. Grant reads, writes, metadata access and multipart creation, listing, completion and cancellation. Set lifecycle cleanup for incomplete uploads.
4. Keep relay routes available, including `PUT /api/upload`, `POST /api/upload/check`, the direct start, parts, complete and abort POST routes under `/api/upload/direct/` and POST to the existing download route.

## Check the data path

Upload a test file over 8 MiB. Inspect PUT and GET destinations and compare file digests. Test fallback from a disallowed test origin. Keep signed URLs out of logs. Download signatures last at most 30 seconds. Upload batches last about 15 minutes. The process attempts to abort after 30 minutes without renewed activity.

Local storage, empty files, directory markers, previews, public links and archives still use the server. Set `STARDRIVE_DIRECT_TRANSFER=false` and restart to force relay. A failed transfer can restart from zero. Check the target first if completion is uncertain.

## Tune the queue

| Variable | Default | Range and purpose |
| --- | --- | --- |
| `STARDRIVE_UPLOAD_CONCURRENCY` | 3 | 1–8 files per page and write limit per account |
| `STARDRIVE_UPLOAD_PART_CONCURRENCY` | 3 | 1–6 simultaneous parts per file |
| `STARDRIVE_UPLOAD_PART_MIB` | 8 | 5–512 MiB initial part size |
| `STARDRIVE_UPLOAD_PART_TIMEOUT_SECONDS` | 60 | 5–900 seconds without progress |
| `STARDRIVE_UPLOAD_CHECK_MIB` | 1 | 0–1024 MiB relay preflight threshold |
| `STARDRIVE_UPLOAD_DIRECT_MIN_KIB` | 0 | 0–1048576 KiB direct upload threshold |

Recreate the service after editing `.env`. Peak part concurrency is the product of the first two settings. Test changes on the same files.
