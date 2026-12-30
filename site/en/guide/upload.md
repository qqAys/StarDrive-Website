---
source: docs/USER_GUIDE.md
description: "Choose a destination, open Upload and check the paths in the queue before starting."
---

# Upload files and folders

Choose a destination, open Upload and check the paths in the queue before starting.

<Shot scene="upload" />

## Add files

Select files or a folder, or drop them into the dialog. Selecting a folder includes its outer name and relative paths. Folder pickers omit empty directories. Drag and drop can preserve them in browsers with directory entry support.

Hidden names beginning with a dot are skipped by default. Change this in the queue before starting. Removing a queued item leaves stored files intact.

## Resolve conflicts

Existing directories merge. Matching files are skipped unless you confirm replacement. Rename a file or folder if their types conflict. Quotas count the net increase after replacement.

## Follow progress

Three files run concurrently by default. Wait for **Saved**, even after progress reaches 100%. Minimize the queue to browse without changing the upload destination. Reloading or leaving the page interrupts it.

Stopping preserves completed files. Check the destination before retrying unfinished files from the beginning. Direct transfer failures can also restart through the server. See [transfer limits](./transfer.md).
