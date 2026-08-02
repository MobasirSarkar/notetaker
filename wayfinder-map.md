## Destination

A local-first, mobile-installable PWA for study notes and email templates, built with Vite + React + TS + Shadcn UI. Features a mobile-first bottom dock UI, persistent browser storage (IndexedDB), and a Notion-style rich block editor.

## Notes

- Minimalist, modern UI (no "AI slop"). Impeccable design standards apply.
- Uses `shadcn/ui` with tailwindcss.
- Package manager: `pnpm`.
- Skills: `/skill:impeccable`, `/skill:wayfinder`.

## Decisions so far

- Tech Stack — Vite + React + TypeScript + pnpm. (TanStack Router can be added if multi-page routing is needed, but Vite handles the PWA building perfectly).
- Storage — Local browser DB (IndexedDB), Excalidraw style.
- Editor — Rich Block Editor.
- **[Closed]** Rich text library — BlockNote.
- **[Closed]** Data model — Grid-based UI with tags (flat data structure, heavily tag-driven for quick access).
- **[Closed]** Data safety — Cloudflare R2 / S3 bucket sync (user configures credentials in Settings).
- **[Closed]** UX/Mobile — Instant Copy. Tapping a template copies it immediately; dock has Notes | Templates | Search | Settings.

## Ready for Execution
The map is fully charted. All decisions are locked.

- **Data safety:** How to handle data safety if the browser clears IndexedDB (export/import mechanism?).

## Out of scope

- Cloud sync backend / user authentication.