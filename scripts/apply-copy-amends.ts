import { eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { products, variants } from '../src/db/schema'

interface CopyUpdate {
  description: string
  dimensions?: string
  subtitle?: string
  materials?: string
}

const COPY_AMENDS: Record<string, CopyUpdate> = {
  // NECKLACES (14)
  'silver-porcelain-heart-necklace': {
    description: 'Porcelain heart set in sterling silver on a sterling silver chain.',
    dimensions: 'Pendant 2cm · 18" sterling silver chain',
  },
  'gold-fish-with-stone-necklace': {
    description:
      'Twin fish pendant in 24ct gold plated sterling silver, with a small green stone suspended from the fish tail.',
    dimensions: 'Pendant 6.4cm · 18" gold plated sterling silver chain',
  },
  'silver-heart-with-9ct-gold-heart-necklace': {
    description:
      'A hammered sterling silver heart pendant with a solid 9ct gold heart on a sterling silver chain.',
    dimensions: 'Pendant 2cm · 18" sterling silver chain',
  },
  'gold-heart-and-love-cuff-necklace': {
    description:
      'Hammered gold plated heart with a LOVE ring cuff on a gold plated necklace.',
    dimensions: 'Pendant 1.5cm · 18" gold plated sterling silver chain',
  },
  'letter-with-heart-necklace': {
    description: 'Letter in 24ct gold plate or sterling silver with a heart pendant.',
    dimensions: '18" fine trace chain',
  },
  'gold-disc-and-heart-necklace': {
    description:
      'A hand-stamped LOVE disc with a heart pendant, finished in 24ct gold plate over sterling silver.',
    dimensions: 'Pendant 1.6cm · 18" gold plated sterling silver chain',
  },
  'gold-disc-with-silver-ball-necklace': {
    description:
      'An open gold disc with sunburst texture and a sterling silver ball on a gold plated chain.',
    dimensions: 'Pendant 2.5cm · 18" gold plated sterling silver chain',
  },
  'bird-pendant-necklace': {
    description: 'A handmade bird pendant in 24ct gold plate or sterling silver.',
    dimensions: 'Pendant 1.6cm · 18" fine trace chain',
  },
  'gold-plated-circle-on-silver-chain': {
    description: 'A hammered gold ring pendant on a sterling silver chain.',
    dimensions: 'Pendant 1.5cm · 18" sterling silver chain',
  },
  'silver-disc-and-stone-necklace': {
    description:
      'A hammered sterling silver disc with a beautiful pink cabochon stone on a sterling silver chain.',
    subtitle: 'Hammered 925 Sterling Silver & Pink Cabochon Stone',
    materials: '925 sterling silver, natural pink cabochon stone',
    dimensions: 'Pendant 1.6cm · 18" sterling silver ball chain',
  },
  'silver-heart-and-star-necklace': {
    description: 'Hammered silver heart and star pendant on a sterling silver chain.',
    dimensions: 'Pendant 1.5cm · 18" fine trace chain',
  },
  'gold-love-disc-necklace': {
    description:
      'Hammered gold disc suspended on a fine gold plated chain.\nChoose from three variations.',
    dimensions: 'Pendant 1.6cm · 18" fine gold plated chain',
  },
  'hammered-heart-pendant-necklace': {
    description:
      'Hammered 24ct gold plated heart pendant on a delicate gold plated chain.',
    dimensions: 'Pendant 1.5cm · 18" fine trace chain',
  },
  'gold-heart-love-disc-necklace': {
    description:
      '24ct gold plated disc hand-stamped with a sunburst heart and LOVE on a gold plated chain.',
    dimensions: 'Pendant 1.6cm · 18" fine gold plated chain',
  },

  // EARRINGS (20)
  'crescent-moon-with-sun-studs': {
    description:
      'Dangle crescent moons suspended from the sun, 24ct gold plated on silver and brass.',
    subtitle: '24ct Gold Plated on Silver & Brass',
    materials: '24ct gold plated on sterling silver and brass',
    dimensions: '3.2cm drop · Stud & butterfly backs',
  },
  'large-textured-circle-studs': {
    description: 'Hand-textured circular gold disc 24ct gold plated earrings.',
    dimensions: '2.5cm · Stud & butterfly backs',
  },
  'star-hoop-earrings': {
    description:
      'Everyday 24ct gold plated hoops with star charm.\nAvailable in sterling silver as well.',
    dimensions: '3cm drop · Open hoops',
  },
  'heart-hoop-earrings': {
    description:
      'Everyday 24ct gold plated hoops with heart charm.\nAvailable in sterling silver as well.',
    dimensions: '3cm drop · Open hoops',
  },
  'large-flower-stud-earrings': {
    description: 'Large flower studs, 24ct gold plated on brass.',
    dimensions: '2.5cm · Stud & butterfly backs',
  },
  'flower-cluster-stud-earrings': {
    description:
      'Large cluster of hydrangea flowers in brass with sterling silver posts.',
    subtitle: 'Hand-Formed Brass · Sterling Silver Posts',
    materials: 'Brass, 925 sterling silver posts',
    dimensions: 'Stud & butterfly backs',
  },
  'large-dangle-flower-earrings': {
    description: 'Large flower dangle earrings, 24ct gold plated on brass.',
    dimensions: '5cm drop · Handmade ear hooks',
  },
  'silver-fish-stud-earrings': {
    description:
      'Sterling silver hand-textured fish drop studs, available in 24ct gold plating as well.',
    dimensions: '4.5cm drop · Stud & butterfly backs',
  },
  'crescent-moon-with-star-studs': {
    description: 'Silver crescent moons hanging from silver star studs.',
    dimensions: '2cm drop · Stud & butterfly backs',
  },
  'large-silver-circle-drop-earrings': {
    description: 'Textured open circle silver drop earrings.',
    dimensions: '2.6cm drop · Stud & butterfly backs',
  },
  'drop-circle-stud-earrings': {
    description:
      '24ct gold plated circle stud earrings, versatile for evening and day.',
    dimensions: '2cm drop · Stud & butterfly backs',
  },
  'dangle-gold-circle-with-silver-studs': {
    description: 'Textured gold discs with sterling silver balls.',
    dimensions: '2cm drop · Stud & butterfly backs',
  },
  'large-circle-stud-earrings': {
    description: 'Large hammered gold plated open circle studs.',
    dimensions: '1.8cm · Stud & butterfly backs',
  },
  'small-circle-stud-earrings': {
    description:
      'Delicate hammered gold plated open circle studs, ideal for everyday wear.',
    dimensions: '1cm · Stud & butterfly backs',
  },
  'large-star-stud-earrings': {
    description: 'Hammered hand-crafted 24ct gold plated stars on silver.',
    materials: '24ct gold plated on 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
  },
  'small-star-stud-earrings': {
    description:
      'Small 24ct gold plated stars on silver, great for second piercings.',
    materials: '24ct gold plated on 925 sterling silver',
    dimensions: 'Petite stud & butterfly backs',
  },
  'heart-stud-earrings': {
    description:
      'Beautiful 24ct gold plated heart studs, great for every day. Available in sterling silver as well.',
    dimensions: 'Stud & butterfly backs',
  },
  'sun-stud-earrings': {
    description:
      'Sun studs, 24ct gold plated on silver. Available in sterling silver as well.',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
  },
  'large-moon-stud-earrings': {
    description:
      'Large moon studs, 24ct gold plated on brass, available in sterling silver.',
    materials: '24ct gold plated on brass, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
  },
  'small-moon-stud-earrings': {
    description:
      'Small moon studs, 24ct gold plated on brass, available in sterling silver.',
    materials: '24ct gold plated on brass, or 925 sterling silver',
    dimensions: 'Petite stud & butterfly backs',
  },

  // BRACELETS & BANGLES (6)
  'large-link-silver-bracelet': {
    description:
      'A statement piece, large link sterling silver bracelet with T-bar clasp.',
    dimensions: 'T-bar clasp',
  },
  'medium-link-silver-bracelet': {
    description: 'Alternating round and flat sterling silver links.',
  },
  'small-link-silver-bracelet': {
    description:
      'Silver link bracelet with silver heart charm and lobster claw.',
    dimensions: 'Lobster claw clasp',
  },
  'circle-link-silver-bracelet': {
    description: 'Large circle link silver bracelet with T-bar clasp.',
    dimensions: 'T-bar clasp',
  },
  'silver-bangle-with-gold-star': {
    description: 'Solid silver bangle with 24ct gold plated star charm.',
    subtitle: 'Solid 925 Sterling Silver & 24ct Gold Plated Star',
    materials: 'Solid 925 sterling silver, 24ct gold plated star charm',
    dimensions: '2.5mm width',
  },
  'stacking-silver-bangles': {
    description: 'Hammered sterling silver bangles.',
    dimensions: '3mm width',
  },
}

async function main() {
  const db = getDb()
  let updated = 0
  const missing: string[] = []

  for (const [slug, patch] of Object.entries(COPY_AMENDS)) {
    const existing = await db.query.products.findFirst({
      where: eq(products.slug, slug),
    })
    if (!existing) {
      missing.push(slug)
      console.warn(`  [SKIP] Not found: ${slug}`)
      continue
    }

    await db
      .update(products)
      .set({
        description: patch.description,
        ...(patch.dimensions !== undefined ? { dimensions: patch.dimensions } : {}),
        ...(patch.subtitle !== undefined ? { subtitle: patch.subtitle } : {}),
        ...(patch.materials !== undefined ? { materials: patch.materials } : {}),
        updatedAt: new Date(),
      })
      .where(eq(products.id, existing.id))

    updated++
    console.log(`  [OK] ${slug}`)
  }

  const renamed = await db
    .update(variants)
    .set({ label: 'Standard', updatedAt: new Date() })
    .where(eq(variants.label, 'One of a Kind'))
    .returning({ id: variants.id })
  console.log(`Renamed ${renamed.length} 'One of a Kind' variant labels -> 'Standard'.`)

  console.log(`\nCopy amends complete! Updated ${updated}/${Object.keys(COPY_AMENDS).length} products.`)
  if (missing.length > 0) {
    console.warn(`Missing slugs: ${missing.join(', ')}`)
  }
}

main().catch((err) => {
  console.error('Copy amends failed:', err)
  process.exit(1)
})
