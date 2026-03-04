# AI Prompt — "Knot & Pot" Full-Stack Website (Google Cloud, Deploy-Ready)

---

## Prompt Start

---

Build me a **complete, production-ready, deploy-ready** full-stack e-commerce/showcase website for a handmade artisan business called **"Knot & Pot"**. The business specializes in:

- **Macramé art** — wall hangings, plant hangers, curtains, keychains, and custom macramé shapes
- **Gypsum pots & sculptures** — decorative pots, candle holders, trays, and custom gypsum shapes
- **Handcrafted plant arrangements** — stunning, curated plants styled in the brand's own macramé and gypsum creations

The website must be **fully functional out of the box** — I should only need to set up Google Cloud credentials/keys and deploy. No placeholder logic, no TODO comments, no incomplete features.

---

### 1. TECH STACK (All Google Services)

| Layer            | Technology                                                                 |
|------------------|---------------------------------------------------------------------------|
| **Frontend**     | Next.js 14+ (App Router) with TypeScript and Tailwind CSS                 |
| **Backend/API**  | Next.js API Routes (serverless functions)                                 |
| **Database**     | Google Cloud Firestore (NoSQL) — for products, categories, orders, admin  |
| **File Storage** | Google Cloud Storage (GCS) — for product images, 3D model files (.glb)   |
| **Auth**         | Firebase Authentication (Google Sign-In for admin panel)                  |
| **Hosting**      | Ready to deploy on Google Cloud Run **or** Firebase Hosting               |
| **3D Viewer**    | `<model-viewer>` by Google (for interactive 3D product previews)          |
| **Analytics**    | Google Analytics 4 (GA4) integration                                      |

---

### 2. BRAND & DESIGN DIRECTION

- **Brand Name**: Knot & Pot
- **Tagline**: "Handcrafted with Soul"
- **Vibe**: Earthy, warm, artisan, minimal, modern bohemian
- **Color Palette**:
  - Primary: Warm terracotta / clay (`#C47A5A`)
  - Secondary: Sage green (`#A3B18A`)
  - Accent: Cream / off-white (`#FAF3E0`)
  - Dark: Charcoal (`#2D2D2D`)
  - Text: Dark brown (`#3E2C23`)
- **Typography**:
  - Headings: A serif or elegant display font (e.g., Playfair Display)
  - Body: A clean sans-serif (e.g., DM Sans or Inter)
- **Imagery Style**: Natural textures, soft shadows, lifestyle photography feel
- **Animations**: Subtle scroll-triggered fade-ins, smooth hover effects on product cards

---

### 3. WEBSITE PAGES & FEATURES

#### 3.1 — Home Page
- Hero section with a full-width lifestyle image/video background, brand name, tagline, and a CTA ("Explore Collection")
- Featured products carousel/grid (pulled dynamically from Firestore)
- "Our Craft" section — 3 cards: Macramé, Gypsum, Plants — each linking to filtered catalog
- Testimonials or an Instagram feed embed section
- Footer with social links, contact info, and newsletter signup

#### 3.2 — Product Catalog Page (`/shop`)
- Filterable grid by category: `Macramé` | `Gypsum` | `Plants` | `All`
- Each product card shows: thumbnail image, product name, price, "View" button
- Smooth filtering animations
- Pagination or infinite scroll
- Sort by: Price (Low–High, High–Low), Newest

#### 3.3 — Single Product Page (`/shop/[productId]`)
- Large image gallery (multiple images, swipeable)
- **3D Model Viewer** — If the product has a `.glb` 3D model file, render an interactive 3D viewer using Google's `<model-viewer>` component with:
  - Auto-rotate
  - Pinch-to-zoom / scroll-to-zoom
  - AR preview button (for supported mobile devices)
  - Fallback to image gallery if no 3D model is available
- Product name, description (rich text), price, category tag
- "Inquire / Order via WhatsApp" button (link to WhatsApp with pre-filled message including the product name)
- Related products section at the bottom

#### 3.4 — About Page (`/about`)
- Brand story section
- Photo of the maker/workshop
- Mission and values
- Process showcase (step-by-step how products are made)

#### 3.5 — Contact Page (`/contact`)
- Contact form (Name, Email, Subject, Message) — submissions saved to Firestore
- Google Maps embed (placeholder coordinates)
- WhatsApp direct link
- Social media links

#### 3.6 — Admin Dashboard (`/admin`) — Protected Route
- **Authentication**: Firebase Auth with Google Sign-In. Only whitelisted emails can access.
- **Product Management (Full CRUD)**:
  - Add new product: Name, Description (rich text editor), Price, Category (dropdown), multiple image uploads to GCS, optional `.glb` 3D model file upload to GCS
  - Edit existing products
  - Delete products
  - Toggle product visibility (published/draft)
- **Contact Submissions Viewer**: View messages from the contact form
- **Dashboard Home**: Quick stats — total products, total messages, products by category

---

### 4. DATABASE SCHEMA (Firestore Collections)

```
products/
  ├── {productId}
  │     ├── name: string
  │     ├── description: string (rich text / HTML)
  │     ├── price: number
  │     ├── currency: string (default: "USD")
  │     ├── category: string ("macrame" | "gypsum" | "plants")
  │     ├── images: string[] (GCS URLs)
  │     ├── modelUrl: string | null (GCS URL to .glb file)
  │     ├── isPublished: boolean
  │     ├── isFeatured: boolean
  │     ├── createdAt: timestamp
  │     └── updatedAt: timestamp

categories/
  ├── {categoryId}
  │     ├── name: string
  │     ├── slug: string
  │     └── description: string

contactMessages/
  ├── {messageId}
  │     ├── name: string
  │     ├── email: string
  │     ├── subject: string
  │     ├── message: string
  │     ├── isRead: boolean
  │     └── createdAt: timestamp

adminUsers/
  ├── {email}
  │     └── role: string ("admin")
```

---

### 5. GOOGLE CLOUD STORAGE STRUCTURE

```
knot-and-pot-bucket/
  ├── products/
  │     ├── {productId}/
  │     │     ├── image-1.webp
  │     │     ├── image-2.webp
  │     │     └── model.glb
  ├── site-assets/
  │     ├── hero-bg.webp
  │     └── logo.png
```

---

### 6. 3D MODEL VIEWER REQUIREMENTS

Use Google's `<model-viewer>` web component (`@google/model-viewer`):

```html
<model-viewer
  src="{{modelUrl}}"
  alt="3D view of {{productName}}"
  auto-rotate
  camera-controls
  ar
  ar-modes="webxr scene-viewer quick-look"
  shadow-intensity="1"
  exposure="0.8"
  style="width: 100%; height: 500px;"
>
  <button slot="ar-button">View in AR</button>
</model-viewer>
```

- Show a tab or toggle on the product page: "Photos" | "3D View"
- If `modelUrl` is null, hide the 3D tab entirely
- On mobile, enable the AR button so users can see the product in their space

---

### 7. DEPLOYMENT & CONFIGURATION

Provide a **clear, step-by-step `SETUP.md`** file with:

1. How to create a Firebase project
2. How to enable Firestore, Firebase Auth, and Cloud Storage
3. How to create a GCS bucket with correct CORS and permissions
4. How to generate a Firebase service account key
5. Where to place the credentials (`.env.local` file with clearly named variables)
6. How to seed initial data (provide a seed script that populates sample products)
7. How to whitelist an admin email
8. How to deploy to:
   - **Option A**: Firebase Hosting + Cloud Functions
   - **Option B**: Google Cloud Run (with provided `Dockerfile`)

Provide both a `Dockerfile` and a `firebase.json` config.

All environment variables should be in a single `.env.local` file:

```env
# Firebase / Google Cloud
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=

# Firebase Admin (server-side)
FIREBASE_ADMIN_PROJECT_ID=
FIREBASE_ADMIN_CLIENT_EMAIL=
FIREBASE_ADMIN_PRIVATE_KEY=

# Google Cloud Storage
GCS_BUCKET_NAME=

# Admin
ADMIN_WHITELISTED_EMAILS=your-email@gmail.com

# WhatsApp
NEXT_PUBLIC_WHATSAPP_NUMBER=+961XXXXXXXX
```

---

### 8. FILE & FOLDER STRUCTURE

Provide the full project with this structure:

```
knot-and-pot/
├── public/
│   ├── placeholder-images/        # Sample product images
│   └── favicon.ico
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx               # Home
│   │   ├── shop/
│   │   │   ├── page.tsx           # Catalog
│   │   │   └── [productId]/
│   │   │       └── page.tsx       # Single Product
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── admin/
│   │   │   ├── layout.tsx         # Auth guard
│   │   │   ├── page.tsx           # Dashboard
│   │   │   ├── products/
│   │   │   │   ├── page.tsx       # Product list
│   │   │   │   ├── new/page.tsx   # Add product
│   │   │   │   └── [id]/edit/page.tsx
│   │   │   └── messages/page.tsx
│   │   └── api/
│   │       ├── products/
│   │       ├── upload/
│   │       ├── contact/
│   │       └── auth/
│   ├── components/
│   │   ├── layout/                # Navbar, Footer, etc.
│   │   ├── product/               # ProductCard, ProductGrid, ModelViewer
│   │   ├── admin/                 # Admin-specific components
│   │   └── ui/                    # Buttons, Inputs, Modals, etc.
│   ├── lib/
│   │   ├── firebase.ts            # Client SDK init
│   │   ├── firebaseAdmin.ts       # Admin SDK init
│   │   ├── storage.ts             # GCS upload/delete helpers
│   │   └── utils.ts
│   ├── hooks/                     # Custom React hooks
│   └── types/                     # TypeScript interfaces
├── scripts/
│   └── seed.ts                    # Database seeder
├── SETUP.md                       # Step-by-step deployment guide
├── Dockerfile
├── firebase.json
├── .env.local.example
├── tailwind.config.ts
├── next.config.js
├── tsconfig.json
├── package.json
└── README.md
```

---

### 9. NON-NEGOTIABLE REQUIREMENTS

1. **No placeholder code** — every feature must be fully implemented and working
2. **No TODO comments** — the code must be production-complete
3. **Responsive design** — pixel-perfect on mobile, tablet, and desktop
4. **SEO optimized** — proper meta tags, Open Graph, semantic HTML, sitemap
5. **Performance** — image optimization (WebP, lazy loading), code splitting
6. **Accessibility** — proper ARIA labels, keyboard navigation, color contrast
7. **Error handling** — graceful error states, loading skeletons, 404 page
8. **Security** — admin routes fully protected, API routes validated, Firestore rules provided
9. **Type safety** — full TypeScript, no `any` types
10. **The only manual step I should do is**: Create the Google/Firebase project, paste credentials into `.env.local`, and run the deploy command

---

### 10. DELIVERABLES CHECKLIST

- [ ] Complete Next.js project with all pages and features
- [ ] Firestore security rules file (`firestore.rules`)
- [ ] Cloud Storage CORS configuration file
- [ ] Database seed script with 6+ sample products (2 per category)
- [ ] `SETUP.md` with numbered, copy-paste-friendly deployment instructions
- [ ] `Dockerfile` for Cloud Run deployment
- [ ] `firebase.json` for Firebase Hosting deployment
- [ ] `.env.local.example` with all required variables documented
- [ ] `README.md` with project overview

---

## Prompt End

---

> **Usage Tip**: Paste this entire prompt into a capable AI coding assistant (such as Claude with computer use, Cursor, Windsurf, or similar). If the output is too large for one response, ask it to generate the project in parts: (1) Setup & Config, (2) Frontend pages, (3) Admin dashboard, (4) API routes & database, (5) Deployment files.
