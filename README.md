# 📝 Notetaker PWA

A minimalist, local-first, mobile-installable Progressive Web App (PWA) for managing study notes and email templates. Built with a focus on speed, privacy, and mobile UX.

## ✨ Features

* **Mobile-First Design:** Features a bottom navigation dock tailored for touchscreen usability.
* **Local-First Storage:** All data lives instantly on your device using IndexedDB—no hanging loading spinners or network requirements.
* **Rich Note-Taking:** Features a Notion-style block editor powered by BlockNote.
* **Template Clipboard:** A grid-based template manager. Tap any template card to instantly copy its contents to your device clipboard.
* **Global Search:** Instantly search across the text and tags of both notes and templates.
* **Encrypted Cloud Backup:** Manually sync a JSON snapshot of your entire database to any S3-compatible bucket (like Cloudflare R2). S3 credentials are encrypted locally using AES-GCM and a Master Password to protect against XSS attacks.

## 🛠️ Tech Stack

* **Framework:** React 19 + Vite
* **Language:** TypeScript
* **Styling:** Tailwind CSS v4 + Shadcn UI
* **Database:** Dexie.js (IndexedDB wrapper)
* **Editor:** BlockNote
* **Cloud Sync:** `@aws-sdk/client-s3` (AWS SDK v3)

## 🚀 Getting Started

### Prerequisites
Ensure you have Node.js and [pnpm](https://pnpm.io/) installed.

### Installation
```bash
cd notetaker-pwa
pnpm install
```

### Development
To run the app in development mode:
*(Note: PWA Service Workers are disabled in dev mode to allow for Hot Module Replacement).*
```bash
pnpm run dev
```

### Testing PWA Installability
To test the PWA features (like the automatic "Install App" prompt and offline mode), you must build the app and run the preview server:
```bash
pnpm run build
pnpm run preview
```
*Note: Browsers strictly require an `https://` connection or `localhost` to allow PWA installation. If you are testing on your phone via a local network IP address, use a secure tunnel like `localtunnel` or `cloudflared`.*

## ☁️ Cloudflare R2 Backup Setup

To enable the manual cloud sync feature:
1. Create a Cloudflare R2 bucket.
2. Add the following **CORS policy** to your bucket settings:
   ```json
   [
     {
       "AllowedOrigins": [
         "http://localhost:4173",
         "http://localhost:5173",
         "*"
       ],
       "AllowedMethods": ["GET", "PUT"],
       "AllowedHeaders": ["*"],
       "ExposeHeaders": ["ETag"]
     }
   ]
   ```
3. Generate an R2 API token with **Object Read & Write** permissions specifically scoped to your new bucket.
4. Enter your credentials in the **Settings** tab of the app and create a Master Password to secure them.