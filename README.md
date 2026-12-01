# CVNEXT

AI-powered resume analyzer and ATS feedback platform built with React Router, Tailwind CSS, PDF.js, and Puter.js.

## Features

- Client-side PDF-to-image preview and text extraction using `pdfjs-dist`
- AI-powered ATS compatibility, tone & style, content, structure, and skills scoring via Puter.js
- Persistent resume analysis history with Puter KV & FS
- One-click improvement prompt generation on each resume review

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Production Build & Vercel Deployment

This app runs in React Router SPA mode (`ssr: false` in `react-router.config.ts`) and builds static assets to `build/client`.

```bash
npm run typecheck
npm run build
```

`vercel.json` is configured with `outputDirectory: "build/client"` and a SPA rewrite to `/index.html` for client-side routes.
