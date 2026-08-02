## Question

Since we are using Local Storage (IndexedDB) without a cloud backend, how do we protect the user from accidental data loss?

**Context:**
Browsers can occasionally clear IndexedDB under extreme storage pressure, or if the user clears site data.
Should we include a manual "Export all to JSON" / "Import from JSON" feature in the settings?

## Resolution
**Decision:** S3/Cloudflare R2 Backup. The user will provide S3 credentials in settings. We will build a sync mechanism that pushes/pulls a JSON snapshot to their Cloudflare R2 bucket for backup.