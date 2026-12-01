# CVNEXT

**AI-Powered Resume Analyzer & ATS Scoring Platform**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-cvnext--six.vercel.app-606beb?style=for-the-badge)](https://cvnext-six.vercel.app/)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React Router](https://img.shields.io/badge/React%20Router-v7-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

**Live Deployment:** [https://cvnext-six.vercel.app/](https://cvnext-six.vercel.app/)

---

## Project Overview

**CVNEXT** is a client-side AI resume analysis and Applicant Tracking System (ATS) scoring web application. Candidates upload a PDF resume alongside a target company name, job title, and job description, and receive an interactive review containing an overall readiness score, an ATS compatibility score, categorized improvement tips, and a one-click prompt generator to rewrite weak sections.

Built as a Single-Page Application (SPA) with **React Router v7** and **Puter.js**, CVNEXT runs without a custom backend server—leveraging browser-based PDF rendering/text extraction (`pdfjs-dist`) and Puter's cloud authentication, file storage, key-value store, and multi-model AI capabilities.

---

## Key Features

- **PDF Resume Upload & Client-Side Preview:** Drag-and-drop or browse PDF uploads (up to 20 MB) with `react-dropzone`, rendered client-side via `pdfjs-dist` into high-resolution PNG previews and multi-page extracted text (with automatic Puter AI OCR fallback for image-based PDFs).
- **AI-Driven ATS Scoring:** Evaluates resume compatibility against modern Applicant Tracking Systems with a 0–100 score, visual score indicators, and actionable pass/improve checklists.
- **Job Description Matching:** Accepts target company name, role title, and full job description to tailor AI feedback and keyword recommendations to the specific application.
- **Structured Feedback Breakdown:** Delivers an overall score gauge alongside expandable accordion categories for **Tone & Style**, **Content**, **Structure**, and **Skills**, pairing high-level tips with detailed explanations.
- **One-Click Improvement Prompt Generator:** Compiles flagged improvement items, scores, and job context into a ready-to-paste AI rewrite prompt copied directly to the clipboard.
- **Persistent Analysis History:** Stores uploaded PDFs, generated PNG previews, and JSON analysis reports per authenticated user using **Puter FS** and **Puter KV**, allowing users to revisit or delete past reviews from the dashboard.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework & Routing** | React 19, React Router v7 (SPA mode, `ssr: false`), TypeScript |
| **Styling & UI** | Tailwind CSS v4 (`@tailwindcss/vite`), `tw-animate-css`, `clsx`, `tailwind-merge` |
| **State Management** | Zustand (`usePuterStore`) |
| **PDF Processing** | `pdfjs-dist` (client-side canvas rendering + text extraction) |
| **File Upload** | `react-dropzone` |
| **Cloud Backend (BaaS)** | Puter.js v2 (`auth`, `fs`, `kv`, `ai` with multi-model fallback) |
| **Build & Deployment** | Vite, Vercel (`build/client` static output + SPA rewrite) |

---

## Project Structure

```text
CVNEXT/
├── app/
│   ├── components/
│   │   ├── Accordion.tsx         # Context-driven collapsible sections
│   │   ├── ATS.tsx               # ATS score card & improvement checklist
│   │   ├── Details.tsx           # Expandable category feedback breakdown
│   │   ├── FileUploader.tsx      # Drag-and-drop PDF uploader (20 MB limit)
│   │   ├── Navbar.tsx            # Top navigation & sign-out action
│   │   ├── ResumeCard.tsx        # Card layout with thumbnail & score ring
│   │   ├── ResumeHistoryItem.tsx # Dashboard history row with delete support
│   │   ├── ScoreBadge.tsx        # Strong / Good Start / Needs Work pill
│   │   ├── ScoreCircle.tsx       # Circular SVG progress ring
│   │   ├── ScoreGauge.tsx        # Semi-circular SVG score gauge
│   │   └── Summary.tsx           # Overall score & category summary card
│   ├── lib/
│   │   ├── pdf2img.ts            # PDF.js worker setup, PNG export & text extraction
│   │   ├── puter.ts              # Zustand store wrapping Puter auth, fs, kv & ai
│   │   └── utils.ts              # cn(), formatSize(), generateUUID()
│   ├── routes/
│   │   ├── auth.tsx              # Puter authentication & ?next= redirect handler
│   │   ├── home.tsx              # Authenticated dashboard & past analyses list
│   │   ├── resume.tsx            # Split-view resume preview, review & prompt copy
│   │   └── upload.tsx            # Resume upload form & AI analysis pipeline
│   ├── app.css                   # Tailwind v4 theme tokens & component utilities
│   ├── root.tsx                  # Root HTML shell, Puter.js script & ErrorBoundary
│   └── routes.ts                 # React Router route definitions
├── constants/
│   └── index.ts                  # AI response schema & prompt builder
├── public/                       # Static icons, illustrations & pdf.worker.min.mjs
├── types/
│   ├── index.d.ts                # Resume, Feedback & Job domain interfaces
│   └── puter.d.ts                # Puter SDK & AI response type definitions
├── package.json
├── react-router.config.ts        # SPA mode configuration (ssr: false)
├── tsconfig.json
├── vercel.json                   # Vercel build output & SPA fallback rewrites
└── vite.config.ts
```

---

## Local Setup

### Prerequisites

- **Node.js** (v20+ recommended)
- **npm** (comes with Node.js)

### Installation & Development

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd CVNEXT
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

4. **Type-check and build for production:**
   ```bash
   npm run typecheck
   npm run build
   ```
   Because the application runs in React Router SPA mode (`ssr: false` in `react-router.config.ts`), `npm run build` emits static client assets to `build/client/`, which `vercel.json` serves with a rewrite to `/index.html`.
