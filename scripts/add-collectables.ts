import { eq } from 'drizzle-orm'
import { getDb } from '../src/db'
import { products, variants } from '../src/db/schema'

const COLLECTABLES = [
  {
    slug: 'dog-in-mint-party-hat',
    title: 'Dog in Mint Party Hat',
    subtitle: 'Mohair & Wool Felt · Striped Dungarees & Green Scarf',
    description:
      'Handmade collectable ginger dog dressed in striped dungarees, a hand-knitted green scarf, and a mint felt party hat with yellow pom-pom. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-1.jpg',
    sku: 'CB-COL-01',
    sortOrder: 101,
  },
  {
    slug: 'elephant-in-pink-coat',
    title: 'Elephant in Pink Coat',
    subtitle: 'Mohair & Wool Felt · Purple Gingham Dress',
    description:
      'Handmade collectable cream elephant dressed in a pale pink wool felt coat and purple gingham dress. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-2.jpg',
    sku: 'CB-COL-02',
    sortOrder: 102,
  },
  {
    slug: 'dog-in-taupe-coat-and-stripes',
    title: 'Dog in Taupe Coat & Stripes',
    subtitle: 'Mohair & Wool Felt · Teal Knitted Scarf & Striped Trousers',
    description:
      'Handmade collectable cream dog dressed in a taupe wool felt coat with button fastening, striped trousers, and a hand-knitted teal scarf. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-3.jpg',
    sku: 'CB-COL-03',
    sortOrder: 103,
  },
  {
    slug: 'dog-in-floral-dress',
    title: 'Dog in Floral Dress',
    subtitle: 'Mohair & Wool Felt · Taupe Coat & Grey Scarf',
    description:
      'Handmade collectable cream dog dressed in a pink floral cotton dress, taupe wool felt coat, and hand-knitted grey scarf. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-4.jpg',
    sku: 'CB-COL-04',
    sortOrder: 104,
  },
  {
    slug: 'elephant-in-pink-crown',
    title: 'Elephant in Pink Crown',
    subtitle: 'Mohair & Wool Felt · Mint Coat & Floral Dress',
    description:
      'Handmade collectable ginger elephant wearing a bright pink felt crown, floral print dress, mint wool felt coat, and hand-knitted pink scarf. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-5.jpg',
    sku: 'CB-COL-05',
    sortOrder: 105,
  },
  {
    slug: 'dog-in-lime-party-hat',
    title: 'Dog in Lime Party Hat',
    subtitle: 'Mohair & Wool Felt · Mint Coat & Striped Trousers',
    description:
      'Handmade collectable golden dog wearing a lime felt party hat with blue pom-pom, mint wool felt coat, hand-knitted blue scarf, and blue striped trousers. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-6.jpg',
    sku: 'CB-COL-06',
    sortOrder: 106,
  },
  {
    slug: 'dog-in-striped-jumper',
    title: 'Dog in Striped Jumper',
    subtitle: 'Mohair & Wool Felt · Hand-Knitted Jumper & Blue Stripes',
    description:
      'Handmade collectable cream dog wearing a hand-knitted green striped jumper, blue knitted scarf, and blue striped trousers. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-7.jpg',
    sku: 'CB-COL-07',
    sortOrder: 107,
  },
  {
    slug: 'dog-in-pink-crown',
    title: 'Dog in Pink Crown',
    subtitle: 'Mohair & Wool Felt · Blush Coat & Red Floral Dress',
    description:
      'Handmade collectable cream dog wearing a deep pink felt crown, blush wool felt coat, and red floral print dress. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-8.jpg',
    sku: 'CB-COL-08',
    sortOrder: 108,
  },
  {
    slug: 'elephant-in-peach-coat',
    title: 'Elephant in Peach Coat',
    subtitle: 'Mohair & Wool Felt · Grey Scarf & Blue Stripes',
    description:
      'Handmade collectable cream elephant wearing a soft peach wool felt coat with floral fabric button, hand-knitted grey scarf, and blue striped trousers. Made from mohair, wool felt, glass eyes and polyester filling — all clothes made by hand in my East Devon workshop. Not suitable for children under 14 years of age.',
    image: '/images/collectables/collectable-9.jpg',
    sku: 'CB-COL-09',
    sortOrder: 109,
  },
] as const

async function main() {
  const db = getDb()
  const now = new Date()

  for (const item of COLLECTABLES) {
    const existing = await db.query.products.findFirst({
      where: eq(products.slug, item.slug),
      with: { variants: true },
    })

    if (existing) {
      await db
        .update(products)
        .set({
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          category: 'collectables',
          materials:
            'Mohair, wool felt, glass eyes, polyester filling; handmade clothes',
          dimensions:
            'Around 17cm tall (excluding hat) · Not suitable for children under 14 years',
          pricePence: 10000,
          images: [item.image],
          featured: false,
          published: true,
          madeToOrder: false,
          sortOrder: item.sortOrder,
          updatedAt: now,
        })
        .where(eq(products.id, existing.id))
      console.log('Updated:', item.slug)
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
            'Around 17cm tall (excluding hat) · Not suitable for children under 14 years',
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
      console.log('Inserted:', item.slug, '(£100)')
    }
  }

  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
