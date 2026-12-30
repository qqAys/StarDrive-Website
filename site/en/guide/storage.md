---
source: docs/OPERATIONS.md
description: "Save multiple storage profiles and activate one for the entire instance. Switching profiles changes the visible file space without copying data."
---

# Storage profiles

Save multiple storage profiles and activate one for the entire instance. Switching profiles changes the visible file space without copying data.

<Shot scene="storage" />

## Create and switch

In **Console → Storage backend**, choose **New profile**. Select a driver and complete the form. Changing the driver clears its fields. Saving and testing the profile are separate steps. Leaving credentials blank while editing keeps the stored values. Retest after editing.

Finish transfers, record the current profile and check the destination before activation. Refresh open pages afterwards and verify file lists and links. If a driver or decryption key is missing, file operations pause. Use `/console/` to restore the original key and SDK or explicitly switch to a verified profile.

## Local disk

By default, user files live under `app_data/storage/users/<id>`. Leave room for the old and new copies during replacements. Interrupted local uploads may leave temporary files. Stop the service and verify ownership before cleanup.

## Alibaba Cloud OSS

Enter the region, endpoint, bucket, access keys and optional prefix. The SDK v2 connection check reads bucket information. Grant separate permissions for listing, reads, writes, copies, deletion and multipart uploads. Use an isolated test prefix.

Moves copy before deleting. Batch deletion verifies results for groups of up to 1,000 objects. On failure check both paths before retrying.

## S3-compatible storage

Use a trusted endpoint origin, preferably HTTPS, plus region, bucket name, credentials and an optional prefix. Omit paths and ARNs. The driver uses path-style requests. Tests create, read and delete a unique object under `<prefix>/.stardrive-probes/`. Check cleanup and lifecycle rules for versioned buckets.

Test the saved profile before activation. Switch away before editing an active S3 profile. Single-object copy is limited to 5 GiB. Interrupted directory moves can leave partial copies. User data is separated by `<prefix>/users/<id>/`.
