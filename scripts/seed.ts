/**
 * Seed script — populates Firestore with sample data for Knot & Pot
 * Usage: npm run seed
 * Requires: .env.local with FIREBASE_ADMIN_* credentials
 *
 * Runs a clean wipe of products, categories, and contactMessages before seeding.
 */

import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getFirestore, Timestamp } from 'firebase-admin/firestore'
import * as dotenv from 'dotenv'
import * as path from 'path'

dotenv.config({ path: path.join(process.cwd(), '.env.local') })

const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, '\n')

if (!process.env.FIREBASE_ADMIN_PROJECT_ID || !privateKey || !process.env.FIREBASE_ADMIN_CLIENT_EMAIL) {
  console.error('❌  Missing Firebase Admin credentials in .env.local')
  process.exit(1)
}

const app = getApps().length
  ? getApps()[0]
  : initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_ADMIN_PROJECT_ID!,
        clientEmail: process.env.FIREBASE_ADMIN_CLIENT_EMAIL!,
        privateKey: privateKey!,
      }),
    })

const db = getFirestore(app)

// ---- Reliable placeholder images via picsum.photos ----
// picsum.photos/seed/<word>/800/600 always returns the same image for that seed word

const MACRAME_1 = 'https://picsum.photos/seed/macrame-wall/800/800'
const MACRAME_2 = 'https://picsum.photos/seed/macrame-hanger/800/800'
const GYPSUM_1  = 'https://picsum.photos/seed/gypsum-pot/800/800'
const GYPSUM_2  = 'https://picsum.photos/seed/gypsum-candle/800/800'
const PLANTS_1  = 'https://picsum.photos/seed/plants-desert/800/800'
const PLANTS_2  = 'https://picsum.photos/seed/plants-pothos/800/800'

const now = Timestamp.now()

const categories = [
  { id: 'macrame', name: 'Macramé',  slug: 'macrame', description: 'Handknotted macramé wall art, plant hangers, and home décor.' },
  { id: 'gypsum',  name: 'Gypsum',   slug: 'gypsum',  description: 'Cast and hand-finished gypsum pots, candle holders, and sculptures.' },
  { id: 'plants',  name: 'Plants',   slug: 'plants',  description: 'Curated living plant arrangements styled in our handcrafted pieces.' },
]

const products = [
  {
    name: 'Bohemian Wall Hanging',
    description: `<p>A stunning hand-knotted macramé wall hanging crafted from premium natural cotton rope. Features an intricate diamond pattern with long flowing fringe tassels.</p><p>Perfect for living rooms, bedrooms, or any wall that needs a touch of bohemian warmth.</p><ul><li>100% natural cotton rope</li><li>Driftwood hanger included</li><li>Approximately 60cm wide × 90cm tall</li></ul>`,
    price: 85, currency: 'USD', category: 'macrame',
    images: [MACRAME_1, MACRAME_2],
    modelUrl: null, isPublished: true, isFeatured: true,
    createdAt: now, updatedAt: now,
  },
  {
    name: 'Macramé Plant Hanger Set',
    description: `<p>A set of three hand-knotted plant hangers in graduated sizes. Each features a wide basket cradle to securely hold your favorite pots.</p><ul><li>Holds pots from 8cm to 20cm diameter</li><li>Natural cotton, undyed</li><li>Includes adjustable length loop</li></ul>`,
    price: 55, currency: 'USD', category: 'macrame',
    images: [MACRAME_2, MACRAME_1],
    modelUrl: null, isPublished: true, isFeatured: false,
    createdAt: now, updatedAt: now,
  },
  {
    name: 'Terracotta-Finish Gypsum Pot',
    description: `<p>A sculptural gypsum pot with a hand-applied terracotta finish. Each piece is unique — hand-cast and finished individually.</p><ul><li>Diameter: 12cm, Height: 14cm</li><li>Drainage hole included</li><li>Sealed for moisture resistance</li></ul>`,
    price: 40, currency: 'USD', category: 'gypsum',
    images: [GYPSUM_1, GYPSUM_2],
    modelUrl: null, isPublished: true, isFeatured: true,
    createdAt: now, updatedAt: now,
  },
  {
    name: 'Gypsum Candle Holder Tray Set',
    description: `<p>An elegant set of three gypsum candle holders on a matching tray. Available in natural white or warm cream with gold accent.</p><ul><li>Holds standard taper or pillar candles</li><li>Tray dimensions: 30cm × 12cm</li><li>Food-safe sealant finish</li></ul>`,
    price: 65, currency: 'USD', category: 'gypsum',
    images: [GYPSUM_2, GYPSUM_1],
    modelUrl: null, isPublished: true, isFeatured: true,
    createdAt: now, updatedAt: now,
  },
  {
    name: 'Desert Garden Arrangement',
    description: `<p>A curated desert garden with slow-growing succulents and cacti in our signature gypsum bowl pot.</p><ul><li>Includes 4–6 succulent varieties</li><li>Gypsum bowl diameter: 20cm</li><li>Low maintenance — perfect for beginners</li><li>Care guide included</li></ul>`,
    price: 75, currency: 'USD', category: 'plants',
    images: [PLANTS_1, PLANTS_2],
    modelUrl: null, isPublished: true, isFeatured: true,
    createdAt: now, updatedAt: now,
  },
  {
    name: 'Hanging Pothos in Macramé',
    description: `<p>A lush, trailing Pothos in one of our signature macramé hangers. Beautiful, easy to grow, and air-purifying.</p><ul><li>Comes with a 15cm terracotta pot inside the hanger</li><li>Thrives in low to medium indirect light</li><li>Complete care instructions included</li></ul>`,
    price: 90, currency: 'USD', category: 'plants',
    images: [PLANTS_2, PLANTS_1],
    modelUrl: null, isPublished: true, isFeatured: false,
    createdAt: now, updatedAt: now,
  },
]

const adminEmail = process.env.ADMIN_WHITELISTED_EMAILS?.split(',')[0]?.trim()

async function clearCollection(name: string) {
  const snap = await db.collection(name).get()
  if (snap.empty) return
  const batch = db.batch()
  snap.docs.forEach((d) => batch.delete(d.ref))
  await batch.commit()
  console.log(`  🗑  Cleared ${snap.size} docs from "${name}"`)
}

async function seed() {
  console.log('🌱  Starting seed...\n')

  // Wipe existing data so re-runs don't create duplicates
  console.log('🧹  Clearing existing data...')
  await clearCollection('products')
  await clearCollection('categories')
  await clearCollection('contactMessages')

  // Seed categories
  console.log('\n📁  Seeding categories...')
  for (const cat of categories) {
    await db.collection('categories').doc(cat.id).set(cat)
    console.log(`  ✔ ${cat.name}`)
  }

  // Seed products
  console.log('\n📦  Seeding products...')
  for (const product of products) {
    const ref = db.collection('products').doc()
    await ref.set(product)
    console.log(`  ✔ ${product.name} (${ref.id})`)
  }

  // Seed admin user
  if (adminEmail) {
    console.log('\n👤  Seeding admin user...')
    await db.collection('adminUsers').doc(adminEmail).set({ role: 'admin' })
    console.log(`  ✔ ${adminEmail}`)
  } else {
    console.log('\n⚠️   No ADMIN_WHITELISTED_EMAILS — skipping admin seed')
  }

  // Sample contact message
  console.log('\n💬  Seeding sample contact message...')
  await db.collection('contactMessages').add({
    name: 'Sara Khalil',
    email: 'sara@example.com',
    subject: 'Custom macramé inquiry',
    message: "Hi! I'm interested in a custom wall hanging for my living room. Could you please share more details about sizing and customization options?",
    isRead: false,
    createdAt: Timestamp.now(),
  })
  console.log('  ✔ Sample message added')

  console.log('\n✅  Seed complete!')
  process.exit(0)
}

seed().catch((err) => {
  console.error('❌  Seed failed:', err)
  process.exit(1)
})
