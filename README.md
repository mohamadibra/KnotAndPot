# Knot & Pot — Website

A production-ready full-stack e-commerce/showcase website for a handmade artisan business specializing in macramé art, gypsum pots & sculptures, and curated plant arrangements.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router) + TypeScript + Tailwind CSS |
| Backend | Next.js API Routes (serverless) |
| Database | Google Cloud Firestore |
| Storage | Google Cloud Storage |
| Auth | Firebase Authentication (Google Sign-In) |
| 3D Viewer | Google `<model-viewer>` |
| Analytics | Google Analytics 4 |

## Features

- **Home** — Hero, featured products, craft showcase, testimonials
- **Shop** — Filterable/sortable product catalog with infinite scroll
- **Product Detail** — Image gallery, 3D model viewer, WhatsApp order button
- **About** — Brand story, values, process
- **Contact** — Form saved to Firestore, WhatsApp/email links
- **Admin** — Full CRUD product management, contact message viewer, stats dashboard

## Quick Start

See [SETUP.md](./SETUP.md) for the full deployment guide.

```bash
cp .env.local.example .env.local
# Fill in your Firebase credentials...
npm install
npm run seed   # populate Firestore with sample data
npm run dev
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home
│   ├── shop/                 # Catalog + product detail
│   ├── about/                # About page
│   ├── contact/              # Contact form
│   ├── admin/                # Protected admin dashboard
│   └── api/                  # API routes
├── components/
│   ├── layout/               # Navbar, Footer
│   ├── product/              # ProductCard, Gallery, ModelViewer
│   ├── home/                 # Hero, Featured, Craft, Testimonials
│   └── ui/                   # Button, Input, Modal, Skeleton
├── lib/
│   ├── firebase.ts           # Client SDK
│   ├── firebaseAdmin.ts      # Admin SDK
│   ├── storage.ts            # GCS helpers
│   └── utils.ts
├── hooks/
│   ├── useAuth.ts
│   └── useProducts.ts
└── types/
    └── index.ts
scripts/
└── seed.ts                   # Database seeder
```

## Deployment

- **Firebase Hosting**: `firebase deploy`
- **Cloud Run**: Build with `Dockerfile`, deploy with `gcloud run deploy`

See [SETUP.md](./SETUP.md) for step-by-step instructions.
