import fs from 'node:fs/promises'
import path from 'node:path'
import { put } from '@vercel/blob'
import { eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { products } from '../src/db/schema'

const MODELLED_DIR = path.join(process.cwd(), 'jewellery-modelled')

async function main() {
  const db = getDb()
  const filterSlugs = new Set(process.argv.slice(2))
  const entries = (await fs.readdir(MODELLED_DIR))
    .filter((f) => f.endsWith('.jpg') || f.endsWith('.jpeg'))
    .filter((f) => filterSlugs.size === 0 || filterSlugs.has(f.replace(/\.(jpe?g)$/i, '')))
    .sort()

  if (entries.length === 0) {
    console.log('No modelled images found in jewellery-modelled/')
    return
  }

  console.log(`Found ${entries.length} modelled images in jewellery-modelled/. Uploading to Vercel Blob and updating Postgres...`)

  let updated = 0
  const missing: string[] = []

  for (const filename of entries) {
    const slug = filename.replace(/\.(jpe?g)$/i, '')
    const existing = await db.query.products.findFirst({
      where: eq(products.slug, slug),
    })

    if (!existing) {
      missing.push(slug)
      console.warn(`  [SKIP] No product found for slug: ${slug}`)
      continue
    }

    const filePath = path.join(MODELLED_DIR, filename)
    const buffer = await fs.readFile(filePath)
    const blob = await put(`catalog-modelled/${slug}.jpg`, buffer, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'image/jpeg',
    })

    const studioImages = (existing.images ?? []).filter(
      (url) => !url.includes('/catalog-modelled/')
    )
    const nextImages = [blob.url, ...studioImages]

    await db
      .update(products)
      .set({
        images: nextImages,
        updatedAt: new Date(),
      })
      .where(eq(products.id, existing.id))

    updated++
    console.log(`  [OK] ${slug} -> ${blob.url} (${nextImages.length} total photos)`)
  }

  console.log(`\nDone! Updated ${updated}/${entries.length} products.`)
  if (missing.length > 0) {
    console.warn(`Missing slugs: ${missing.join(', ')}`)
  }
}

main().catch((err) => {
  console.error('Upload failed:', err)
  process.exit(1)
})
