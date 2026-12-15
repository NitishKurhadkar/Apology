# Apology Dashboard

A pixel-faithful React recreation of https://subhsandesh.in/apology-dashboard.

## Run locally

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build
```

Stack: React 18 + Vite, Tailwind CSS 3, Framer Motion, Lucide React, canvas-confetti, html-to-image + jsPDF (certificate / deed PDF export). Fonts (Fredoka, Inter, Outfit, Tinos) are self-hosted in `public/fonts`.

## What's included

- **Dashboard** (`src/dashboard`): hero, Anger-o-Meter (mood face, slider, page tint), scratch card (canvas, reveal at 45%, confetti), Whack-a-mole (shown once photos are added), Sweet Bribery Desk + Certificate of Forgiveness, sorry letter (+ voice), Memory Lane, **Our Memory Box** (custom addition: flip-to-read polaroids with hidden notes; opening all of them unlocks a final message and lowers the anger meter as she goes through them), runaway "No" button, Deed of Reconciliation with press-and-hold fingerprint seal, toasts, snap-scrolling sections with arrow buttons / keyboard navigation, background music with built-in synthesised lofi fallback.
- **Custom additions** (beyond the original): live "days together" counter in the hero, "What I did wrong" accountability cards, tear-off Love Coupons, "Open when…" envelopes, Our Memory Box polaroids, a Reasons-I-Love-You jar, and an after-"Yes" celebration screen with a first-date plan. Most of them lower the anger meter as she goes through them.
- **Builder** (`src/editor`, `src/page`): Create / Edit sheet with every field of the original (names, relationship, headline, letter, voice recording/upload, photo cropper, scratch secret, promises, timeline, music library, delivery email, password), live preview, "Save & preview", and draft persistence in `localStorage`.

## Local-only limitations

The original relies on its backend for these; the clone keeps the UI but stops short:

- "Write it for me" (AI writer) reports *"AI isn't available right now - you can still fill this in yourself."*
- "Publish" requires a delivery email (same as the original) and otherwise shows *"Publish failed"*.
- Signing the deed always behaves like the original's preview mode.
- Background songs stream from the original CDN; if unavailable, the synthesised lofi loop plays.