---
source: docs/USER_GUIDE.md
description: "Download as the signed-in user or create a separate share link for a recipient."
---

# Download and share

Download as the signed-in user or create a separate share link for a recipient.

<Shot scene="share" />

## Download files

Single files can download directly from object storage. A multi-selection produces a `tar.gz` archive with relative paths and empty folders. Keep sources stable and verify the archive if a stream breaks. Keep temporary download URLs private.

## Send a share link

Set [Service URL](./setup.md) first. Choose **Create share link** from the row menu, details or preview. Expiry and open count are unlimited by default. Pick a limit and send an optional access code separately. Anonymous sharing hides sender details. Names, metadata and contents remain visible.

A successful visit counts once. Reloading or opening your own link counts again. Browsing, previewing, switching files and downloading within a visit do not. Chat previews may consume an open, so add an access code to limited links.

## Preview a shared file

After entering any required code, use **Preview file** on a single-file link. For folders, browse into the directory and use the eye icon. Switch files within the directory and close to return to the same position.

Guests can preview images, media, PDFs, text and tables. Markdown opens as source. Office files up to 32 MiB can be converted with LibreOffice. Preview addresses work only in the current browser while the file is open. Switching files or closing the preview revokes the address.

## Revoke access

Find your link under **Share links** by name or path. Disabling it prevents new browsing, preview and download requests. Enabling it preserves the limits. Deleting revokes associated download addresses and keeps the source.

Cleanup checks every page, including entries outside the current search. Check the active profile first. Disabled links alone and targets that cannot be verified are retained.
