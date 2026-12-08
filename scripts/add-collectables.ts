import { eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { products, variants } from '../src/db/schema'

const COLLECTABLES = [
  {
    sku: 'CB-COL-01',
    slug: 'wilf',
    title: 'Wilf',
    subtitle: 'Mohair & Wool Felt · Striped Dungarees & Green Scarf',
    description:
      'Wilf is a handmade collectable ginger dog dressed in striped dungarees, a hand-knitted green scarf, and a mint felt party hat with yellow pom-pom. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-1.jpg',
    sortOrder: 101,
  },
  {
    sku: 'CB-COL-02',
    slug: 'olive',
    title: 'Olive',
    subtitle: 'Mohair & Wool Felt · Pink Coat & Purple Gingham Dress',
    description:
      'Olive is a handmade collectable cream elephant dressed in a pale pink wool felt coat and purple gingham dress. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-2.jpg',
    sortOrder: 102,
  },
  {
    sku: 'CB-COL-03',
    slug: 'bessie',
    title: 'Bessie',
    subtitle: 'Mohair & Wool Felt · Oatmeal Coat & Striped Trousers',
    description:
      'Bessie is a handmade collectable cream dog dressed in an oatmeal wool felt coat with button fastening, striped trousers, and a hand-knitted teal scarf. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-3.jpg',
    sortOrder: 103,
  },
  {
    sku: 'CB-COL-04',
    slug: 'flo',
    title: 'Flo',
    subtitle: 'Mohair & Wool Felt · Oatmeal Coat & Floral Dress',
    description:
      'Flo is a handmade collectable cream dog dressed in a pink floral cotton dress, oatmeal wool felt coat, and hand-knitted grey scarf. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-4.jpg',
    sortOrder: 104,
  },
  {
    sku: 'CB-COL-05',
    slug: 'elsie',
    title: 'Elsie',
    subtitle: 'Mohair & Wool Felt · Mint Coat, Pink Crown & Floral Dress',
    description:
      'Elsie is a handmade collectable ginger elephant wearing a bright pink felt crown, floral print dress, mint wool felt coat, and hand-knitted pink scarf. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-5.jpg',
    sortOrder: 105,
  },
  {
    sku: 'CB-COL-06',
    slug: 'eddie',
    title: 'Eddie',
    subtitle: 'Mohair & Wool Felt · Lime Party Hat & Mint Coat',
    description:
      'Eddie is a handmade collectable golden dog wearing a lime felt party hat with blue pom-pom, mint wool felt coat, hand-knitted blue scarf, and blue striped trousers. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-6.jpg',
    sortOrder: 106,
  },
  {
    sku: 'CB-COL-07',
    slug: 'sid',
    title: 'Sid',
    subtitle: 'Mohair & Wool Felt · Hand-Knitted Jumper & Blue Stripes',
    description:
      'Sid is a handmade collectable cream dog wearing a hand-knitted green striped jumper, blue knitted scarf, and blue striped trousers. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-7.jpg',
    sortOrder: 107,
  },
  {
    sku: 'CB-COL-08',
    slug: 'dilly',
    title: 'Dilly',
    subtitle: 'Mohair & Wool Felt · Pink Crown, Blush Coat & Floral Dress',
    description:
      'Dilly is a handmade collectable cream dog wearing a deep pink felt crown, blush wool felt coat, and red floral print dress. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-8.jpg',
    sortOrder: 108,
  },
  {
    sku: 'CB-COL-09',
    slug: 'arthur',
    title: 'Arthur',
    subtitle: 'Mohair & Wool Felt · Peach Coat & Blue Stripes',
    description:
      'Arthur is a handmade collectable cream elephant wearing a soft peach wool felt coat with floral fabric button, hand-knitted grey scarf, and blue striped trousers. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-9.jpg',
    sortOrder: 109,
  },
] as const

async function main() {
  const db = getDb()
  const now = new Date()

  // Pass 1: temporarily park existing slugs so swapping names (e.g. wilf/sid/arthur) never hits unique constraint
  for (const item of COLLECTABLES) {
    const existingVariant = await db.query.variants.findFirst({
      where: eq(variants.sku, item.sku),
    })
    if (existingVariant) {
      await db
        .update(products)
        .set({ slug: `tmp-${item.sku.toLowerCase()}`, updatedAt: now })
        .where(eq(products.id, existingVariant.productId))
    }
  }

  // Pass 2: write final confirmed names, slugs, descriptions & sortOrder
  for (const item of COLLECTABLES) {
    const existingVariant = await db.query.variants.findFirst({
      where: eq(variants.sku, item.sku),
    })

    if (existingVariant) {
      await db
        .update(products)
        .set({
          slug: item.slug,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          category: 'collectables',
          materials:
            'Mohair, wool felt, glass eyes, polyester filling; handmade clothes',
          dimensions:
            'Around 17cm tall (excluding hat) · Delivered in a dusky pink linen bag · Not suitable for children under 14 years',
          pricePence: 10000,
          images: [item.image],
          featured: false,
          published: true,
          madeToOrder: false,
          sortOrder: item.sortOrder,
          updatedAt: now,
        })
        .where(eq(products.id, existingVariant.productId))
      console.log('Updated:', item.sku, '->', item.title, `(/shop/${item.slug})`)
    } else {
      const [created] = await db
        .insert(products)
        .values({
          slug: item.slug,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          category: 'collectables',
          materials:
            'Mohair, wool felt, glass eyes, polyester filling; handmade clothes',
          dimensions:
            'Around 17cm tall (excluding hat) · Delivered in a dusky pink linen bag · Not suitable for children under 14 years',
          pricePence: 10000,
          images: [item.image],
          featured: false,
          published: true,
          madeToOrder: false,
          sortOrder: item.sortOrder,
        })
        .returning()

      await db.insert(variants).values({
        productId: created.id,
        label: 'Standard',
        sku: item.sku,
        pricePence: 10000,
        imageUrl: item.image,
        status: 'available',
        sortOrder: 0,
      })
      console.log('Inserted:', item.title, `(/shop/${item.slug})`)
    }
  }

  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
