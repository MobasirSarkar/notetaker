## Question

How should the data be organized for both the Notes and the Clipboard templates?

**Context:**
- **Notes (Study):** Do they need notebooks, folders, or just a flat list with tags?
- **Clipboard (Email Templates):** Do they need categorization (e.g., "Work", "Personal", "Recruiting") or is a single searchable list sufficient?

Deciding this dictates the IndexedDB schema.

## Resolution

**Decision:** Grid-based UI with Tags. Data will be stored as a flat list but heavily organized and filtered by tags (e.g., "golang", "resume", "backend"). This optimizes for quick visual scanning and 1-tap copy/pasting.