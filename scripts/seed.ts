import { eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { products, variants, type VariantStatus } from '../src/db/schema'

interface SeedProduct {
  slug: string
  title: string
  subtitle: string
  description: string
  category: 'pendants' | 'necklaces' | 'rings' | 'earrings' | 'bracelets'
  materials: string
  dimensions: string
  pricePence: number
  images: string[]
  featured: boolean
  sortOrder: number
  variants: Array<{
    label: string
    sku: string
    status?: VariantStatus
    pricePence?: number | null
  }>
}

const DEMO_PRODUCTS: SeedProduct[] = [
  {
    slug: 'hand-stamped-silver-letter-pendant',
    title: 'Hand-Stamped Silver Letter Pendant',
    subtitle: 'Recycled 925 Sterling Silver · 18" Fine Trace Chain',
    description:
      'Each letter disc is hand-cut, gently hammered for subtle light-catching texture, and individually hand-stamped in the studio. Because every piece is shaped and stamped by hand, no two discs are identical — once a letter is claimed, it is gone until the next small batch.',
    category: 'pendants',
    materials: 'Recycled 925 sterling silver, brushed satin finish',
    dimensions: '12mm organic disc · 1.2mm thickness · 18" sterling silver chain',
    pricePence: 4800,
    images: ['/images/demo/letter-pendant.jpg', '/images/demo/hero-studio.jpg'],
    featured: true,
    sortOrder: 1,
    variants: [
      { label: 'A', sku: 'CB-LP-A', status: 'available' },
      { label: 'B', sku: 'CB-LP-B', status: 'sold' },
      { label: 'C', sku: 'CB-LP-C', status: 'available' },
      { label: 'E', sku: 'CB-LP-E', status: 'available' },
      { label: 'H', sku: 'CB-LP-H', status: 'available' },
      { label: 'J', sku: 'CB-LP-J', status: 'available' },
      { label: 'L', sku: 'CB-LP-L', status: 'available' },
      { label: 'M', sku: 'CB-LP-M', status: 'available' },
      { label: 'R', sku: 'CB-LP-R', status: 'sold' },
      { label: 'S', sku: 'CB-LP-S', status: 'available' },
    ],
  },
  {
    slug: 'sea-green-tourmaline-stacking-ring',
    title: 'Sea-Green Tourmaline Stacking Ring',
    subtitle: 'One of a Kind · Recycled 925 Sterling Silver',
    description:
      'A tactile trio of delicately hammered silver bands crowned with a natural sea-green cabochon tourmaline in a smooth handmade bezel setting. Forged as a singular studio piece — ready to post in a cotton-lined presentation box.',
    category: 'rings',
    materials: 'Recycled 925 sterling silver, natural cabochon tourmaline',
    dimensions: 'UK Ring Size N · 5mm cabochon bezel',
    pricePence: 11500,
    images: ['/images/demo/tourmaline-ring.jpg'],
    featured: true,
    sortOrder: 2,
    variants: [{ label: 'Size N · One of a Kind', sku: 'CB-TR-01', status: 'available' }],
  },
  {
    slug: 'organic-two-tone-teardrop-hoops',
    title: 'Organic Two-Tone Teardrop Hoops',
    subtitle: 'Brushed 9ct Gold Accent & Hammered Sterling Silver',
    description:
      'Feather-light open teardrop hoops forged from fine silver wire and paired with warm brushed gold detail. Effortless for everyday wear while catching the light with every movement.',
    category: 'earrings',
    materials: 'Recycled 925 sterling silver with 9ct yellow gold accent',
    dimensions: '24mm drop · 16mm width',
    pricePence: 6800,
    images: ['/images/demo/teardrop-earrings.jpg'],
    featured: true,
    sortOrder: 3,
    variants: [{ label: 'One of a Kind', sku: 'CB-TH-01', status: 'available' }],
  },
  {
    slug: 'pebble-horizon-studio-necklace',
    title: 'Pebble Horizon Studio Necklace',
    subtitle: 'Organic Hammered Silver & Warm Gold Forms',
    description:
      'Inspired by weathered British coastal pebbles, each charm is hand-forged to an organic silhouette and finished with a soft satin sheen. Choose from the three one-of-a-kind shapes currently on the bench.',
    category: 'necklaces',
    materials: 'Recycled 925 sterling silver, brushed gold vermeil detail',
    dimensions: '18" fine trace chain · 14–18mm organic charm',
    pricePence: 5800,
    images: ['/images/demo/hero-studio.jpg', '/images/demo/letter-pendant.jpg'],
    featured: true,
    sortOrder: 4,
    variants: [
      { label: 'Hammered Oval', sku: 'CB-PH-OVAL', status: 'available' },
      { label: 'Brushed Pebble', sku: 'CB-PH-PEBBLE', status: 'available' },
      { label: 'Coastal Disc', sku: 'CB-PH-DISC', status: 'sold' },
    ],
  },
]

async function seed() {
  const db = getDb()

  for (const item of DEMO_PRODUCTS) {
    const existing = await db.query.products.findFirst({
      where: eq(products.slug, item.slug),
    })

    if (existing) {
      console.log(`Skipping existing piece: ${item.slug}`)
      continue
    }

    const [created] = await db
      .insert(products)
      .values({
        slug: item.slug,
        title: item.title,
        subtitle: item.subtitle,
        description: item.description,
        category: item.category,
        materials: item.materials,
        dimensions: item.dimensions,
        pricePence: item.pricePence,
        images: item.images,
        featured: item.featured,
        published: true,
        sortOrder: item.sortOrder,
      })
      .returning()

    await db.insert(variants).values(
      item.variants.map((v, idx) => ({
        productId: created.id,
        label: v.label,
        sku: v.sku,
        pricePence: v.pricePence ?? null,
        status: v.status ?? 'available',
        sortOrder: idx,
      }))
    )

    console.log(`Seeded piece: ${item.title} (${item.variants.length} variants)`)
  }

  console.log('Seed complete.')
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
