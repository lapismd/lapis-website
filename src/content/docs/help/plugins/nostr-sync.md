---
title: Nostr Sync preview
description: Availability and boundaries of experimental vault sync.
---

Nostr Sync is an experimental source preview for encrypted Nostr-based vault synchronization, device pairing and its own revision history. Its runtime ID is `nostr-sync`, and it is disabled by default.

## Availability

Use Nostr Sync only if your app offers the preview and includes instructions for pairing and recovery. The preview is unavailable for general installation.

Follow your app’s pairing and recovery instructions before syncing a vault. Keep a separate backup.

Nostr Sync records its own sync history. Use [History](/help/plugins/history/) to review local file revisions.
