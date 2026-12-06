import fs from 'node:fs/promises'
import path from 'node:path'
import { put } from '@vercel/blob'
import { eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { products, variants } from '../src/db/schema'

const V3_SOURCE =
  '/Users/timburley/.gemini/antigravity/brain/85d2ff0b-beb9-47d7-852b-e8b6cb467a7a/flower_cluster_stud_earrings_v3_1796565337272.jpg'

async function main() {
  const db = getDb()

  // 1. Upload flower-cluster-stud-earrings v3 triangle cluster modelled photo
  const imgBuffer = await fs.readFile(V3_SOURCE)
  await fs.mkdir(path.join(process.cwd(), 'jewellery-modelled'), {
    recursive: true,
  })
  await fs.writeFile(
    path.join(
      process.cwd(),
      'jewellery-modelled/flower-cluster-stud-earrings.jpg'
    ),
    imgBuffer
  )

  const blob = await put(
    'catalog-modelled/flower-cluster-stud-earrings-v3.jpg',
    imgBuffer,
    {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'image/jpeg',
    }
  )
  console.log('Uploaded flower cluster v3:', blob.url)

  // 2. Flower cluster stud earrings -> £80 + v3 modelled image
  const flowerCluster = await db.query.products.findFirst({
    where: eq(products.slug, 'flower-cluster-stud-earrings'),
    with: { variants: true },
  })
  if (!flowerCluster) throw new Error('flower-cluster-stud-earrings not found')

  const otherFlowerImages = flowerCluster.images.filter(
    (u) => !u.includes('/catalog-modelled/')
  )
  await db
    .update(products)
    .set({
      pricePence: 8000,
      images: [blob.url, ...otherFlowerImages],
      updatedAt: new Date(),
    })
    .where(eq(products.id, flowerCluster.id))

  await db
    .update(variants)
    .set({ pricePence: 8000, updatedAt: new Date() })
    .where(eq(variants.productId, flowerCluster.id))
  console.log('Updated flower-cluster-stud-earrings -> £80 + v3 photo')

  // 3. Letter with Heart Necklace -> Made to Order, choose any letter A-Z
  const letterProduct = await db.query.products.findFirst({
    where: eq(products.slug, 'letter-with-heart-necklace'),
    with: { variants: true },
  })
  if (!letterProduct) throw new Error('letter-with-heart-necklace not found')

  await db
    .update(products)
    .set({
      madeToOrder: true,
      subtitle: 'Made to Order · Choose Any Letter A–Z · Gold Plate or Silver',
      description:
        'Individually made to order in 24ct gold plate on sterling silver or solid 925 sterling silver, paired with a hammered heart pendant on an 18" fine trace chain. Choose any letter A–Z — please allow a little extra time for Cath to make your piece in East Devon.',
      updatedAt: new Date(),
    })
    .where(eq(products.id, letterProduct.id))

  for (const v of letterProduct.variants) {
    if (v.sku === 'CB-LWH-GC' || v.label.toLowerCase().includes('gold')) {
      await db
        .update(variants)
        .set({
          label: '24ct Gold Plated on Silver',
          pricePence: 14000,
          status: 'available',
          updatedAt: new Date(),
        })
        .where(eq(variants.id, v.id))
    } else {
      await db
        .update(variants)
        .set({
          label: '925 Sterling Silver',
          pricePence: 12000,
          status: 'available',
          updatedAt: new Date(),
        })
        .where(eq(variants.id, v.id))
    }
  }
  console.log('Updated letter-with-heart-necklace -> madeToOrder + clean finishes')

  // 4. Stacking Silver Bangles -> SOLD + Made to Order enquiry
  const stackingBangles = await db.query.products.findFirst({
    where: eq(products.slug, 'stacking-silver-bangles'),
  })
  if (!stackingBangles) throw new Error('stacking-silver-bangles not found')

  await db
    .update(products)
    .set({ madeToOrder: true, updatedAt: new Date() })
    .where(eq(products.id, stackingBangles.id))
  await db
    .update(variants)
    .set({
      status: 'sold',
      reservedUntil: null,
      reservedSessionId: null,
      updatedAt: new Date(),
    })
    .where(eq(variants.productId, stackingBangles.id))
  console.log('Updated stacking-silver-bangles -> SOLD + madeToOrder')

  // 5. Large Link Silver Bracelet -> SOLD + Made to Order enquiry + unfeature on /
  const largeBracelet = await db.query.products.findFirst({
    where: eq(products.slug, 'large-link-silver-bracelet'),
  })
  if (!largeBracelet) throw new Error('large-link-silver-bracelet not found')

  await db
    .update(products)
    .set({ madeToOrder: true, featured: false, updatedAt: new Date() })
    .where(eq(products.id, largeBracelet.id))
  await db
    .update(variants)
    .set({
      status: 'sold',
      reservedUntil: null,
      reservedSessionId: null,
      updatedAt: new Date(),
    })
    .where(eq(variants.productId, largeBracelet.id))
  console.log('Updated large-link-silver-bracelet -> SOLD + madeToOrder + featured=false')

  // 6. Feature Circle Link Silver Bracelet in its place so / has 8 available pieces
  await db
    .update(products)
    .set({ featured: true, updatedAt: new Date() })
    .where(eq(products.slug, 'circle-link-silver-bracelet'))
  console.log('Updated circle-link-silver-bracelet -> featured=true')

  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
