# Knot & Pot — Setup & Deployment Guide

Follow these steps in order. Every command is copy-paste ready.

---

## Prerequisites

- Node.js 20+ installed
- A Google account
- `gcloud` CLI installed → https://cloud.google.com/sdk/docs/install (for Cloud Run deployment)
- `firebase` CLI installed → `npm install -g firebase-tools`

---

## Step 1 — Create a Firebase Project

1. Go to **https://console.firebase.google.com**
2. Click **Add project** → name it `knot-and-pot` → enable Google Analytics (recommended)
3. In the project console:
   - Go to **Build → Firestore Database** → Create database → Start in **production mode** → pick your region (e.g. `us-central1`)
   - Go to **Build → Authentication** → Get started → Enable **Google** as a Sign-in Provider
   - Go to **Build → Storage** → Get started → pick the same region as Firestore

---

## Step 2 — Register Your Web App

1. In Firebase console, click the **</>** (web) icon to add a web app
2. Name it `knot-and-pot-web`
3. Copy the `firebaseConfig` object — you'll need these values for your `.env.local`

---

## Step 3 — Create a Service Account (Admin SDK)

1. In Firebase console → **Project Settings** → **Service Accounts**
2. Click **Generate new private key** → download the JSON file
3. From the JSON, extract:
   - `project_id` → `FIREBASE_ADMIN_PROJECT_ID`
   - `client_email` → `FIREBASE_ADMIN_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_ADMIN_PRIVATE_KEY`

---

## Step 4 — Create the GCS Bucket

The Storage bucket was already created in Step 1. Find the bucket name in:
**Firebase console → Storage → Files** — the bucket URL is `gs://<bucket-name>.appspot.com`

Set your CORS policy:

```bash
gsutil cors set cors.json gs://YOUR_BUCKET_NAME
```

Set public read access for the `products/` folder:

```bash
gsutil iam ch allUsers:objectViewer gs://YOUR_BUCKET_NAME
```

---

## Step 5 — Configure Environment Variables

```bash
cp .env.local.example .env.local
```

Open `.env.local` and fill in every value:

```env
# From Step 2 — Firebase web app config
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=knot-and-pot.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=knot-and-pot
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=knot-and-pot.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXXX

# From Step 3 — Service account key
FIREBASE_ADMIN_PROJECT_ID=knot-and-pot
FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@knot-and-pot.iam.gserviceaccount.com
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\nMIIEow...\n-----END RSA PRIVATE KEY-----\n"

# From Step 4
GCS_BUCKET_NAME=knot-and-pot.appspot.com

# Your Gmail address — you'll use this to log into /admin
ADMIN_WHITELISTED_EMAILS=yourname@gmail.com

# WhatsApp business number with country code
NEXT_PUBLIC_WHATSAPP_NUMBER=+96170123456

# Your domain (can leave as localhost for local dev)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **IMPORTANT for private key:** Paste the entire `private_key` value from the JSON, wrapped in double quotes. Replace all literal newlines with `\n`.

---

## Step 6 — Deploy Firestore Rules and Indexes

```bash
firebase login
firebase use --add   # select your project knot-and-pot
firebase deploy --only firestore:rules,firestore:indexes
firebase deploy --only storage
```

---

## Step 7 — Install Dependencies & Seed the Database

```bash
npm install
npm run seed
```

This will create:
- 3 categories (Macramé, Gypsum, Plants)
- 6 sample products (2 per category)
- 1 admin user (your email from `ADMIN_WHITELISTED_EMAILS`)
- 1 sample contact message

---

## Step 8 — Test Locally

```bash
npm run dev
```

- Visit **http://localhost:3000** — the homepage
- Visit **http://localhost:3000/shop** — the product catalog
- Visit **http://localhost:3000/admin** — sign in with your Google account

---

## Deployment

### Option A — Firebase Hosting + Cloud Functions

> Note: This requires the Blaze (pay-as-you-go) Firebase plan.

```bash
npm run build
firebase deploy --only hosting,functions
```

### Option B — Google Cloud Run (Recommended for production)

**Build and push the Docker image:**

```bash
gcloud auth login
gcloud config set project knot-and-pot

docker build -t gcr.io/knot-and-pot/nextjs \
  --build-arg NEXT_PUBLIC_FIREBASE_API_KEY="..." \
  --build-arg NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="..." \
  --build-arg NEXT_PUBLIC_FIREBASE_PROJECT_ID="knot-and-pot" \
  --build-arg NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="knot-and-pot.appspot.com" \
  --build-arg NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="..." \
  --build-arg NEXT_PUBLIC_FIREBASE_APP_ID="..." \
  --build-arg NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID="..." \
  --build-arg NEXT_PUBLIC_WHATSAPP_NUMBER="+96170123456" \
  --build-arg NEXT_PUBLIC_APP_URL="https://your-domain.com" \
  .

docker push gcr.io/knot-and-pot/nextjs
```

**Deploy to Cloud Run:**

```bash
gcloud run deploy knot-and-pot \
  --image gcr.io/knot-and-pot/nextjs \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars "FIREBASE_ADMIN_PROJECT_ID=knot-and-pot,FIREBASE_ADMIN_CLIENT_EMAIL=...,FIREBASE_ADMIN_PRIVATE_KEY=...,GCS_BUCKET_NAME=...,ADMIN_WHITELISTED_EMAILS=..."
```

---

## Step 9 — Whitelist Additional Admin Emails

To give another person admin access, add a document to Firestore manually:

**Firestore console → `adminUsers` collection → Add document**
- Document ID: `theirname@gmail.com`
- Field: `role` (string) = `admin`

Or use the Firebase Admin SDK in a script:

```js
await db.collection('adminUsers').doc('theirname@gmail.com').set({ role: 'admin' })
```

---

## Step 10 — Add a Custom Domain (Optional)

**Firebase Hosting:** Project Settings → Hosting → Add custom domain

**Cloud Run:** Go to Cloud Run → your service → Manage Custom Domains

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| `FIREBASE_ADMIN_PRIVATE_KEY` format error | Make sure newlines are `\n`, value is in double quotes |
| Products not showing | Check Firestore rules are deployed and `isPublished: true` |
| Admin login fails | Check your email is in `ADMIN_WHITELISTED_EMAILS` and in the `adminUsers` collection |
| GCS upload fails | Check bucket CORS, IAM permissions, and `GCS_BUCKET_NAME` value |
| 3D viewer not loading | `model-viewer` script loads from CDN — check internet connection |
