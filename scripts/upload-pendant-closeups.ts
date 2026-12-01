import fs from 'node:fs/promises'
import path from 'node:path'
import { put } from '@vercel/blob'
import { eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { products } from '../src/db/schema'

const EDITED_DIR = path.join(process.cwd(), 'jewellery-edited')

const NECKLACE_CLOSEUPS: Record<string, string[]> = {
  'silver-porcelain-heart-necklace': ['P1067632', 'P1067629'],
  'gold-fish-with-stone-necklace': ['P1067605'],
  'silver-heart-with-9ct-gold-heart-necklace': ['P1067622'],
  'gold-heart-and-love-cuff-necklace': ['P1067620'],
  'letter-with-heart-necklace': ['P1067615', 'P1067637'],
  'gold-disc-and-heart-necklace': ['P1067618'],
  'gold-disc-with-silver-ball-necklace': ['P1067589'],
  'bird-pendant-necklace': ['P1067610'],
  'gold-plated-circle-on-silver-chain': ['P1067624'],
  'silver-disc-and-stone-necklace': ['P1067628'],
  'silver-heart-and-star-necklace': ['P1067634', 'P1067493'],
  'gold-love-disc-necklace': ['P1067606', 'P1067474', 'P1067487'],
  'hammered-heart-pendant-necklace': ['P1067491', 'P1067470'],
  'gold-heart-love-disc-necklace': ['P1067625'],
}

async function main() {
  const db = getDb()
  const uploadedUrls = new Map<string, string>()

  const allStems = Object.values(NECKLACE_CLOSEUPS).flat()
  console.log(`Uploading ${allStems.length} pendant close-up images to Vercel Blob...`)

  for (const stem of allStems) {
    const filename = `${stem}-closeup.jpg`
    const filePath = path.join(EDITED_DIR, filename)
    const buffer = await fs.readFile(filePath)
    const blob = await put(`catalog/${filename}`, buffer, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'image/jpeg',
    })
    uploadedUrls.set(stem, blob.url)
    console.log(`  [BLOB] ${filename} -> ${blob.url}`)
  }

  console.log('\nUpdating Postgres product galleries...')
  let updated = 0

  for (const [slug, stems] of Object.entries(NECKLACE_CLOSEUPS)) {
    const product = await db.query.products.findFirst({
      where: eq(products.slug, slug),
    })
    if (!product) {
      console.warn(`  [SKIP] Product not found: ${slug}`)
      continue
    }

    // Strip any prior -closeup.jpg URLs for idempotency
    const baseImages = (product.images ?? []).filter(
      (url) => !url.endsWith('-closeup.jpg')
    )

    const nextImages: string[] = []
    const inserted = new Set<string>()

    for (const url of baseImages) {
      nextImages.push(url)
      for (const stem of stems) {
        if (url.endsWith(`/${stem}.jpg`)) {
          const closeupUrl = uploadedUrls.get(stem)
          if (closeupUrl && !inserted.has(stem)) {
            nextImages.push(closeupUrl)
            inserted.add(stem)
          }
        }
      }
    }

    // Append any close-up whose base wasn't matched (safety fallback)
    for (const stem of stems) {
      if (!inserted.has(stem)) {
        const closeupUrl = uploadedUrls.get(stem)
        if (closeupUrl) nextImages.push(closeupUrl)
      }
    }

    await db
      .update(products)
      .set({ images: nextImages, updatedAt: new Date() })
      .where(eq(products.id, product.id))

    updated++
    console.log(`  [DB] ${slug}: ${baseImages.length} -> ${nextImages.length} photos`)
  }

  console.log(`\nDone! Updated ${updated}/${Object.keys(NECKLACE_CLOSEUPS).length} necklace products.`)
}

main().catch((err) => {
  console.error('Failed:', err)
  process.exit(1)
})
