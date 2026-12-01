import fs from 'node:fs/promises'
import path from 'node:path'
import { put } from '@vercel/blob'
import { eq, inArray } from 'drizzle-orm'
import { getDb } from '../src/db'
import {
  products,
  variants,
  type ProductCategory,
} from '../src/db/schema'

const EDITED_DIR = path.join(process.cwd(), 'jewellery-edited')

interface CatalogVariant {
  label: string
  sku: string
  pricePence?: number | null
  imageFile?: string
}

interface CatalogProduct {
  slug: string
  title: string
  subtitle: string
  description: string
  category: ProductCategory
  materials: string
  dimensions: string
  pricePence: number
  imageFiles: string[]
  featured: boolean
  sortOrder: number
  variants: CatalogVariant[]
}

const CATALOG: CatalogProduct[] = [
  // ========================
  // NECKLACES (13 products, 31 photos)
  // ========================
  {
    slug: 'silver-porcelain-heart-necklace',
    title: 'Silver Porcelain Heart Necklace',
    subtitle: 'Hand-Glazed Porcelain & 925 Sterling Silver',
    description:
      'A tactile handmade sterling silver bezel cradling a hand-glazed porcelain heart, suspended on a fine sterling silver trace chain. Presented in our signature monogrammed studio gift box.',
    category: 'necklaces',
    materials: 'Recycled 925 sterling silver, hand-glazed porcelain',
    dimensions: '18" sterling silver trace chain',
    pricePence: 12000,
    imageFiles: [
      'P1067632.jpg',
      'P1067417.jpg',
      'P1067419.jpg',
      'P1067629.jpg',
      'P1067465.jpg',
    ],
    featured: true,
    sortOrder: 1,
    variants: [
      {
        label: 'Pale Aqua Porcelain',
        sku: 'CB-SPH-AQUA',
        pricePence: 12000,
        imageFile: 'P1067632.jpg',
      },
      {
        label: 'Cobalt Blue Porcelain',
        sku: 'CB-SPH-BLUE',
        pricePence: 12000,
        imageFile: 'P1067629.jpg',
      },
    ],
  },
  {
    slug: 'gold-fish-with-stone-necklace',
    title: 'Gold Fish with Stone Necklace',
    subtitle: '24ct Gold Plated on Sterling Silver · Natural Gemstone Drop',
    description:
      'Twin sculpted fish pendants finished in luminous 24ct gold plate over sterling silver, accented with a delicate bezel-set green gemstone drop suspended from the tail.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver, natural green gemstone',
    dimensions: '18" gold plated sterling silver chain',
    pricePence: 18000,
    imageFiles: ['P1067605.jpg', 'P1067424.jpg'],
    featured: true,
    sortOrder: 2,
    variants: [{ label: 'One of a Kind', sku: 'CB-GFS-01' }],
  },
  {
    slug: 'silver-heart-with-9ct-gold-heart-necklace',
    title: 'Silver Heart with 9ct Gold Heart Necklace',
    subtitle: 'Hammered 925 Sterling Silver & Solid 9ct Gold',
    description:
      'A gently hammered sterling silver heart pendant inlaid with a warm brushed solid 9ct gold inner heart, hung on a delicate sterling silver chain.',
    category: 'necklaces',
    materials: '925 sterling silver, solid 9ct yellow gold',
    dimensions: '18" sterling silver chain',
    pricePence: 13000,
    imageFiles: ['P1067622.jpg'],
    featured: true,
    sortOrder: 3,
    variants: [{ label: 'One of a Kind', sku: 'CB-SH9G-01' }],
  },
  {
    slug: 'gold-heart-and-love-cuff-necklace',
    title: 'Gold Heart & Love Cuff Necklace',
    subtitle: '24ct Gold Plated on Sterling Silver Chain',
    description:
      'A hand-forged organic gold heart paired with a miniature hand-stamped LOVE ring cuff on a fine gold plated sterling silver chain. Arrives in our signature CB presentation box.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver',
    dimensions: '18" gold plated sterling silver chain',
    pricePence: 14000,
    imageFiles: ['P1067620.jpg'],
    featured: true,
    sortOrder: 4,
    variants: [{ label: 'One of a Kind', sku: 'CB-GHLC-01' }],
  },
  {
    slug: 'letter-with-heart-necklace',
    title: 'Letter with Heart Necklace',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'A hand-cut initial charm layered alongside a softly sculpted heart pendant on a delicate trace chain. Individually hand-finished in our studio.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver, or solid 925 sterling silver',
    dimensions: '18" fine trace chain',
    pricePence: 12000,
    imageFiles: ['P1067615.jpg', 'P1067637.jpg', 'P1067464.jpg'],
    featured: false,
    sortOrder: 5,
    variants: [
      {
        label: '24ct Gold Plated · Letter C',
        sku: 'CB-LWH-GC',
        pricePence: 14000,
        imageFile: 'P1067615.jpg',
      },
      {
        label: 'Sterling Silver · Letter N',
        sku: 'CB-LWH-SN',
        pricePence: 12000,
        imageFile: 'P1067637.jpg',
      },
    ],
  },
  {
    slug: 'gold-disc-and-heart-necklace',
    title: 'Gold Disc & Heart Necklace',
    subtitle: '24ct Gold Plated on Sterling Silver',
    description:
      'A hand-stamped oval LOVE disc paired with a gently domed organic heart pendant, finished in rich 24ct gold plate over sterling silver.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver',
    dimensions: '18" gold plated sterling silver chain',
    pricePence: 14000,
    imageFiles: ['P1067618.jpg'],
    featured: false,
    sortOrder: 6,
    variants: [{ label: 'One of a Kind', sku: 'CB-GDH-01' }],
  },
  {
    slug: 'gold-disc-with-silver-ball-necklace',
    title: 'Gold Disc with Silver Ball Necklace',
    subtitle: '24ct Gold Plated on Silver · Sunburst Texture',
    description:
      'An open-centre gold disc etched with radial sunburst lines and crowned with a contrasting sterling silver bead bail on a fine gold plated chain.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver, sterling silver detail',
    dimensions: '18" gold plated sterling silver chain',
    pricePence: 14000,
    imageFiles: ['P1067589.jpg', 'P1067476.jpg'],
    featured: false,
    sortOrder: 7,
    variants: [{ label: 'One of a Kind', sku: 'CB-GDSB-01' }],
  },
  {
    slug: 'bird-pendant-necklace',
    title: 'Bird Pendant Necklace',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'A delicate hand-shaped flying bird silhouette suspended on a fine trace chain—effortless for everyday layering.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: '18" fine trace chain',
    pricePence: 11000,
    imageFiles: ['P1067610.jpg', 'P1067432.jpg'],
    featured: false,
    sortOrder: 8,
    variants: [
      { label: '24ct Gold Plated on Silver', sku: 'CB-BIRD-GP', pricePence: 12000 },
      { label: '925 Sterling Silver', sku: 'CB-BIRD-SV', pricePence: 11000 },
    ],
  },
  {
    slug: 'gold-plated-circle-on-silver-chain',
    title: 'Gold Plated Circle on Silver Chain',
    subtitle: 'Two-Tone 24ct Gold Plated Circle & Sterling Silver Chain',
    description:
      'A subtly hammered open gold ring pendant paired with a bright 925 sterling silver trace chain for clean, modern two-tone contrast.',
    category: 'necklaces',
    materials: '24ct gold plated circle, 925 sterling silver chain',
    dimensions: '18" sterling silver chain',
    pricePence: 12000,
    imageFiles: ['P1067624.jpg'],
    featured: false,
    sortOrder: 9,
    variants: [{ label: 'One of a Kind', sku: 'CB-GCSC-01' }],
  },
  {
    slug: 'silver-disc-and-stone-necklace',
    title: 'Silver Disc & Stone Necklace',
    subtitle: 'Hammered 925 Sterling Silver & Cabochon Stone',
    description:
      'A light-catching hand-hammered sterling silver disc paired with a bezel-set natural cabochon stone on a fine sterling silver ball chain.',
    category: 'necklaces',
    materials: '925 sterling silver, natural cabochon stone',
    dimensions: '18" sterling silver ball chain',
    pricePence: 10000,
    imageFiles: ['P1067628.jpg', 'P1067469.jpg'],
    featured: false,
    sortOrder: 10,
    variants: [{ label: 'One of a Kind', sku: 'CB-SDS-01' }],
  },
  {
    slug: 'silver-heart-and-star-necklace',
    title: 'Silver Heart & Star Necklace',
    subtitle: 'Hand-Textured Heart & Star Charms',
    description:
      'A softly textured heart pendant paired with a miniature star charm on a fine trace chain.',
    category: 'necklaces',
    materials: '925 sterling silver (also available 24ct gold plated on silver)',
    dimensions: '18" fine trace chain',
    pricePence: 11000,
    imageFiles: ['P1067634.jpg', 'P1067471.jpg', 'P1067493.jpg'],
    featured: false,
    sortOrder: 11,
    variants: [
      {
        label: '925 Sterling Silver',
        sku: 'CB-SHS-SV',
        pricePence: 11000,
        imageFile: 'P1067634.jpg',
      },
      {
        label: '24ct Gold Plated on Silver',
        sku: 'CB-SHS-GP',
        pricePence: 12000,
        imageFile: 'P1067493.jpg',
      },
    ],
  },
  {
    slug: 'gold-love-disc-necklace',
    title: 'Gold Hammered Disc Necklace',
    subtitle: '24ct Gold Plated on Brass',
    description:
      'Hand-hammered golden discs that catch warm studio light with every movement, suspended on a fine gold chain. Choose from our three current one-of-a-kind disc variations.',
    category: 'necklaces',
    materials: '24ct gold plated on brass',
    dimensions: '18" fine trace chain',
    pricePence: 12000,
    imageFiles: ['P1067606.jpg', 'P1067489.jpg', 'P1067474.jpg', 'P1067487.jpg'],
    featured: false,
    sortOrder: 12,
    variants: [
      {
        label: 'Hammered Disc (Drop Bail)',
        sku: 'CB-GLD-SINGLE',
        pricePence: 12000,
        imageFile: 'P1067606.jpg',
      },
      {
        label: 'Layered Double Disc',
        sku: 'CB-GLD-DOUBLE',
        pricePence: 12000,
        imageFile: 'P1067474.jpg',
      },
      {
        label: 'Hammered Disc with Mini Ring',
        sku: 'CB-GLD-RING',
        pricePence: 12000,
        imageFile: 'P1067487.jpg',
      },
    ],
  },
  {
    slug: 'hammered-heart-pendant-necklace',
    title: 'Hammered Heart Pendant Necklace',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'A clean, softly beaten heart silhouette hand-cut and textured at the bench, suspended on a delicate trace chain.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: '18" fine trace chain',
    pricePence: 11000,
    imageFiles: ['P1067491.jpg', 'P1067470.jpg'],
    featured: false,
    sortOrder: 13,
    variants: [
      {
        label: '24ct Gold Plated on Silver',
        sku: 'CB-HHP-GP',
        pricePence: 12000,
        imageFile: 'P1067491.jpg',
      },
      {
        label: '925 Sterling Silver',
        sku: 'CB-HHP-SV',
        pricePence: 11000,
        imageFile: 'P1067470.jpg',
      },
    ],
  },
  {
    slug: 'gold-heart-love-disc-necklace',
    title: 'Gold Heart & Love Disc Necklace',
    subtitle: '24ct Gold Plated on Sterling Silver · Hand-Stamped Disc',
    description:
      'A luminous 24ct gold plated circular pendant hand-stamped with a radiant sunburst heart and LOVE motif, suspended from a tall handmade bail on a fine gold plated chain.',
    category: 'necklaces',
    materials: '24ct gold plated on 925 sterling silver',
    dimensions: '18" fine gold plated chain',
    pricePence: 12000,
    imageFiles: ['P1067625.jpg'],
    featured: false,
    sortOrder: 14,
    variants: [{ label: 'One of a Kind', sku: 'CB-GHLD-01' }],
  },

  // ========================
  // BRACELETS (4 products, 6 photos)
  // ========================
  {
    slug: 'large-link-silver-bracelet',
    title: 'Large Link Silver Bracelet',
    subtitle: 'Heavy Hand-Forged 925 Sterling Silver · T-Bar Toggle',
    description:
      'A statement heirloom bracelet formed from substantial, hand-forged oval sterling silver links finished with a solid T-bar toggle clasp.',
    category: 'bracelets',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Hand-forged heavy oval links · Toggle fastening',
    pricePence: 50000,
    imageFiles: ['P1067452.jpg'],
    featured: true,
    sortOrder: 14,
    variants: [{ label: 'One of a Kind', sku: 'CB-LLSB-01' }],
  },
  {
    slug: 'medium-link-silver-bracelet',
    title: 'Medium Link Silver Bracelet',
    subtitle: 'Hand-Forged 925 Sterling Silver · Lobster Clasp',
    description:
      'Alternating round and broad flat-bar sterling silver links hand-soldered and polished to a bright lustre, secured with a sturdy lobster clasp.',
    category: 'bracelets',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Alternating circular & flat links · Lobster clasp',
    pricePence: 35000,
    imageFiles: ['P1067434.jpg', 'P1067437.jpg'],
    featured: false,
    sortOrder: 15,
    variants: [{ label: 'One of a Kind', sku: 'CB-MLSB-01' }],
  },
  {
    slug: 'small-link-silver-bracelet',
    title: 'Small Link Silver Bracelet',
    subtitle: '925 Sterling Silver with Heart Charm & CB Hallmark Tag',
    description:
      'Classic oval sterling silver link bracelet finished with a solid silver heart charm, lobster clasp, and our hand-stamped CB maker tag.',
    category: 'bracelets',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Oval link chain · Solid heart charm & CB tag',
    pricePence: 35000,
    imageFiles: ['P1067455.jpg'],
    featured: false,
    sortOrder: 16,
    variants: [{ label: 'One of a Kind', sku: 'CB-SLSB-01' }],
  },
  {
    slug: 'circle-link-silver-bracelet',
    title: 'Circle Link Silver Bracelet',
    subtitle: '925 Sterling Silver · T-Bar Toggle & CB Tag',
    description:
      'Open flat-forged silver circle links joined by crisp banded connectors, completed with a T-bar toggle clasp and hand-stamped CB disc.',
    category: 'bracelets',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Flat circle links · T-bar toggle fastening',
    pricePence: 25000,
    imageFiles: ['P1067458.jpg', 'P1067461.jpg'],
    featured: false,
    sortOrder: 17,
    variants: [{ label: 'One of a Kind', sku: 'CB-CLSB-01' }],
  },

  // ========================
  // BANGLES (2 products, 2 photos)
  // ========================
  {
    slug: 'silver-bangle-with-gold-star',
    title: 'Silver Bangle with Gold Star',
    subtitle: '925 Sterling Silver & 24ct Gold Plated Star Charm',
    description:
      'A sleek solid sterling silver round bangle accented with a playful hand-formed 24ct gold plated star charm.',
    category: 'bracelets',
    materials: '925 sterling silver, 24ct gold plated on silver star charm',
    dimensions: 'Solid round silver wire bangle',
    pricePence: 16000,
    imageFiles: ['P1067642.jpg'],
    featured: true,
    sortOrder: 18,
    variants: [{ label: 'One of a Kind', sku: 'CB-SBGS-01' }],
  },
  {
    slug: 'stacking-silver-bangles',
    title: 'Stacking Silver Bangles',
    subtitle: 'Pair of Hand-Hammered 925 Sterling Silver Bangles',
    description:
      'A harmonious duo of lightly hammered sterling silver bangles designed to catch the light and jingle softly on the wrist.',
    category: 'bracelets',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Set of two hammered sterling silver bangles',
    pricePence: 15000,
    imageFiles: ['P1067644.jpg'],
    featured: false,
    sortOrder: 19,
    variants: [{ label: 'One of a Kind', sku: 'CB-SSB-01' }],
  },

  // ========================
  // EARRINGS (19 products, 39 photos)
  // ========================
  {
    slug: 'crescent-moon-with-sun-studs',
    title: 'Crescent Moon with Sun Studs',
    subtitle: '24ct Gold Plated on Sterling Silver',
    description:
      'Sculptural brushed crescent moons suspended from radiant starburst studs—a luminous celestial statement finished in 24ct gold plate on sterling silver.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver',
    dimensions: 'Stud & butterfly backs · Celestial drop',
    pricePence: 10000,
    imageFiles: ['P1067548.jpg'],
    featured: true,
    sortOrder: 20,
    variants: [{ label: 'One of a Kind', sku: 'CB-CMSS-01' }],
  },
  {
    slug: 'large-textured-circle-studs',
    title: 'Large Textured Circle Studs',
    subtitle: '24ct Gold Plated on Sterling Silver · Sunburst Etching',
    description:
      'Bold circular discs hand-textured with fine radial lines and topped with brushed half-moon studs, plated in rich 24ct gold over sterling silver.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 10000,
    imageFiles: ['P1067499.jpg', 'P1067500.jpg'],
    featured: true,
    sortOrder: 21,
    variants: [{ label: 'One of a Kind', sku: 'CB-LTCS-01' }],
  },
  {
    slug: 'star-hoop-earrings',
    title: 'Star Hoop Earrings',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'Everyday open gold hoops finished with miniature hand-shaped star charms that sway gently with movement.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Open hoop stud fastening',
    pricePence: 8500,
    imageFiles: ['P1067540.jpg', 'P1067686.jpg', 'P1067685.jpg', 'P1067650.jpg'],
    featured: false,
    sortOrder: 22,
    variants: [
      { label: '24ct Gold Plated on Silver', sku: 'CB-STH-GP', pricePence: 10000 },
      { label: '925 Sterling Silver', sku: 'CB-STH-SV', pricePence: 8500 },
    ],
  },
  {
    slug: 'heart-hoop-earrings',
    title: 'Heart Hoop Earrings',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'Warm organic open hoops adorned with sculpted droplet heart charms, handcrafted in sterling silver with optional 24ct gold plating.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Open hoop stud fastening',
    pricePence: 8500,
    imageFiles: ['P1067550.jpg', 'P1067663.jpg', 'P1067661.jpg', 'P1067690.jpg'],
    featured: false,
    sortOrder: 23,
    variants: [
      { label: '24ct Gold Plated on Silver', sku: 'CB-HTH-GP', pricePence: 10000 },
      { label: '925 Sterling Silver', sku: 'CB-HTH-SV', pricePence: 8500 },
    ],
  },
  {
    slug: 'large-flower-stud-earrings',
    title: 'Large Flower Stud Earrings',
    subtitle: '24ct Gold Plated on Brass',
    description:
      'Organic hand-formed five-petal blossom studs finished in warm satin 24ct gold plate over brass, fitted with sterling silver posts and butterfly backs.',
    category: 'earrings',
    materials: '24ct gold plated on brass, sterling silver posts',
    dimensions: 'Stud & butterfly backs',
    pricePence: 10000,
    imageFiles: ['P1067520.jpg', 'P1067511.jpg', 'P1067518.jpg'],
    featured: false,
    sortOrder: 24,
    variants: [
      {
        label: 'One of a Kind',
        sku: 'CB-LFS-SINGLE',
        pricePence: 10000,
        imageFile: 'P1067520.jpg',
      },
    ],
  },
  {
    slug: 'flower-cluster-stud-earrings',
    title: 'Flower Cluster Stud Earrings',
    subtitle: '24ct Gold Plated on Brass · Botanical Cluster',
    description:
      'Statement hand-formed botanical cluster studs layering sculpted four-petal blossoms in warm gold tones, fitted with sterling silver posts and butterfly backs.',
    category: 'earrings',
    materials: '24ct gold plated on brass, sterling silver posts',
    dimensions: 'Stud & butterfly backs',
    pricePence: 10000,
    imageFiles: ['P1067660.jpg', 'P1067658.jpg'],
    featured: false,
    sortOrder: 25,
    variants: [
      {
        label: 'One of a Kind',
        sku: 'CB-LFS-CLUSTER',
        pricePence: 10000,
        imageFile: 'P1067660.jpg',
      },
    ],
  },
  {
    slug: 'large-dangle-flower-earrings',
    title: 'Large Dangle Flower Earrings',
    subtitle: '24ct Gold Plated on Brass · Ear Hook Drops',
    description:
      'Light-as-air four-petal golden flowers suspended from fine handmade ear hooks, shaped by hand for natural movement.',
    category: 'earrings',
    materials: '24ct gold plated on brass',
    dimensions: 'Handmade ear hook drops',
    pricePence: 10000,
    imageFiles: ['P1067516.jpg', 'P1067523.jpg'],
    featured: false,
    sortOrder: 25,
    variants: [
      {
        label: 'Curved Petal',
        sku: 'CB-LDF-CURVED',
        pricePence: 10000,
        imageFile: 'P1067516.jpg',
      },
      {
        label: 'Flat Petal',
        sku: 'CB-LDF-FLAT',
        pricePence: 10000,
        imageFile: 'P1067523.jpg',
      },
    ],
  },
  {
    slug: 'silver-fish-stud-earrings',
    title: 'Fish Stud Earrings',
    subtitle: '925 Sterling Silver',
    description:
      'Playful hand-textured sterling silver fish drop studs with delicate stamped scale detailing.',
    category: 'earrings',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 9000,
    imageFiles: ['P1067559.jpg'],
    featured: false,
    sortOrder: 26,
    variants: [{ label: 'One of a Kind', sku: 'CB-SFSE-01' }],
  },
  {
    slug: 'crescent-moon-with-star-studs',
    title: 'Crescent Moon with Star Studs',
    subtitle: '925 Sterling Silver',
    description:
      'Bright sterling silver crescent moons hanging lightly from miniature star studs.',
    category: 'earrings',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 8000,
    imageFiles: ['P1067561.jpg'],
    featured: false,
    sortOrder: 27,
    variants: [{ label: 'One of a Kind', sku: 'CB-CMST-01' }],
  },
  {
    slug: 'large-silver-circle-drop-earrings',
    title: 'Large Silver Circle Drop Earrings',
    subtitle: '925 Sterling Silver · Hammered Finish',
    description:
      'Luminous hammered sterling silver open circle drops linked beneath minimalist silver ring studs.',
    category: 'earrings',
    materials: 'Solid 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 8000,
    imageFiles: ['P1067552.jpg'],
    featured: false,
    sortOrder: 28,
    variants: [{ label: 'One of a Kind', sku: 'CB-LSCD-01' }],
  },
  {
    slug: 'drop-circle-stud-earrings',
    title: 'Drop Circle Stud Earrings',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'Clean contemporary ring drops suspended from sleek folded bar studs—versatile for day to evening wear.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 7000,
    imageFiles: ['P1067541.jpg'],
    featured: false,
    sortOrder: 29,
    variants: [
      { label: '24ct Gold Plated on Silver', sku: 'CB-DCS-GP', pricePence: 8000 },
      { label: '925 Sterling Silver', sku: 'CB-DCS-SV', pricePence: 7000 },
    ],
  },
  {
    slug: 'dangle-gold-circle-with-silver-studs',
    title: 'Dangle Gold Plated Circle with Silver Studs',
    subtitle: 'Two-Tone 24ct Gold Plated Disc & Sterling Silver Studs',
    description:
      'Finely etched golden discs suspended from elongated V-bails beneath polished sterling silver ball studs.',
    category: 'earrings',
    materials: '24ct gold plated discs, 925 sterling silver ball studs',
    dimensions: 'Stud & butterfly backs',
    pricePence: 8000,
    imageFiles: ['P1067528.jpg'],
    featured: false,
    sortOrder: 30,
    variants: [{ label: 'One of a Kind', sku: 'CB-DGCS-01' }],
  },
  {
    slug: 'large-circle-stud-earrings',
    title: 'Large Circle Stud Earrings',
    subtitle: '24ct Gold Plated on Brass or 925 Sterling Silver',
    description:
      'Hand-hammered open circle studs that catch warm light across every facet.',
    category: 'earrings',
    materials: '24ct gold plated on brass, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 7000,
    imageFiles: ['P1067526.jpg'],
    featured: false,
    sortOrder: 31,
    variants: [
      { label: '24ct Gold Plated on Brass', sku: 'CB-LCS-GB', pricePence: 8000 },
      { label: '925 Sterling Silver', sku: 'CB-LCS-SV', pricePence: 7000 },
    ],
  },
  {
    slug: 'small-circle-stud-earrings',
    title: 'Small Circle Stud Earrings',
    subtitle: '24ct Gold Plated on Brass or 925 Sterling Silver',
    description:
      'Delicate hammered open-circle studs crafted for effortless everyday wear or second piercings.',
    category: 'earrings',
    materials: '24ct gold plated on brass, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 6000,
    imageFiles: ['P1067578.jpg', 'P1067652.jpg'],
    featured: false,
    sortOrder: 32,
    variants: [
      { label: '24ct Gold Plated on Brass', sku: 'CB-SCS-GB', pricePence: 6500 },
      { label: '925 Sterling Silver', sku: 'CB-SCS-SV', pricePence: 6000 },
    ],
  },
  {
    slug: 'large-star-stud-earrings',
    title: 'Large Star Stud Earrings',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'Organic hand-shaped five-point star studs with a soft brushed finish.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 6000,
    imageFiles: ['P1067666.jpg', 'P1067668.jpg'],
    featured: false,
    sortOrder: 33,
    variants: [
      { label: '24ct Gold Plated on Silver', sku: 'CB-LSS-GP', pricePence: 6500 },
      { label: '925 Sterling Silver', sku: 'CB-LSS-SV', pricePence: 6000 },
    ],
  },
  {
    slug: 'small-star-stud-earrings',
    title: 'Small Star Stud Earrings',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'Petite hand-formed star studs—sweet worn solo or layered along the ear.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 5500,
    imageFiles: ['P1067565.jpg', 'P1067676.jpg', 'P1067568.jpg'],
    featured: false,
    sortOrder: 34,
    variants: [
      {
        label: '24ct Gold Plated on Silver',
        sku: 'CB-SSS-GP',
        pricePence: 6000,
        imageFile: 'P1067565.jpg',
      },
      {
        label: '925 Sterling Silver',
        sku: 'CB-SSS-SV',
        pricePence: 5500,
        imageFile: 'P1067568.jpg',
      },
    ],
  },
  {
    slug: 'heart-stud-earrings',
    title: 'Heart Stud Earrings',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'Softly contoured solid heart studs hand-finished with a gentle satin sheen.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 5500,
    imageFiles: ['P1067576.jpg', 'P1067680.jpg', 'P1067573.jpg'],
    featured: false,
    sortOrder: 35,
    variants: [
      {
        label: '24ct Gold Plated on Silver',
        sku: 'CB-HSE-GP',
        pricePence: 6000,
        imageFile: 'P1067576.jpg',
      },
      {
        label: '925 Sterling Silver',
        sku: 'CB-HSE-SV',
        pricePence: 5500,
        imageFile: 'P1067573.jpg',
      },
    ],
  },
  {
    slug: 'sun-stud-earrings',
    title: 'Sun Stud Earrings',
    subtitle: '24ct Gold Plated on Silver or 925 Sterling Silver',
    description:
      'Miniature sculpted sunburst studs that bring a subtle golden sparkle to everyday outfits.',
    category: 'earrings',
    materials: '24ct gold plated on 925 sterling silver, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 5000,
    imageFiles: ['P1067672.jpg'],
    featured: false,
    sortOrder: 36,
    variants: [
      { label: '24ct Gold Plated on Silver', sku: 'CB-SUN-GP', pricePence: 6000 },
      { label: '925 Sterling Silver', sku: 'CB-SUN-SV', pricePence: 5000 },
    ],
  },
  {
    slug: 'large-moon-stud-earrings',
    title: 'Large Moon Stud Earrings',
    subtitle: '24ct Gold Plated on Brass or 925 Sterling Silver',
    description:
      'Curved hand-cut crescent moon studs with a gentle organic texture.',
    category: 'earrings',
    materials: '24ct gold plated on brass, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 6000,
    imageFiles: ['P1067583.jpg'],
    featured: false,
    sortOrder: 37,
    variants: [
      { label: '24ct Gold Plated on Brass', sku: 'CB-LMS-GB', pricePence: 6500 },
      { label: '925 Sterling Silver', sku: 'CB-LMS-SV', pricePence: 6000 },
    ],
  },
  {
    slug: 'small-moon-stud-earrings',
    title: 'Small Moon Stud Earrings',
    subtitle: '24ct Gold Plated on Brass or 925 Sterling Silver',
    description:
      'Dainty crescent moon studs, easy to wear alone or paired with our star and circle studs.',
    category: 'earrings',
    materials: '24ct gold plated on brass, or 925 sterling silver',
    dimensions: 'Stud & butterfly backs',
    pricePence: 5000,
    imageFiles: ['P1067581.jpg', 'P1067678.jpg', 'P1067682.jpg'],
    featured: false,
    sortOrder: 38,
    variants: [
      { label: '24ct Gold Plated on Brass', sku: 'CB-SMS-GB', pricePence: 5500 },
      { label: '925 Sterling Silver', sku: 'CB-SMS-SV', pricePence: 5000 },
    ],
  },
]

const OLD_DEMO_SLUGS = [
  'hand-stamped-silver-letter-pendant',
  'sea-green-tourmaline-stacking-ring',
  'organic-two-tone-teardrop-hoops',
  'pebble-horizon-studio-necklace',
]

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('BLOB_READ_WRITE_TOKEN is not set')
  }

  // Verify every curated file in jewellery-edited/ is accounted for
  const diskFiles = (await fs.readdir(EDITED_DIR))
    .filter((f) => /\.jpe?g$/i.test(f) && !f.startsWith('.'))
    .sort()

  const mappedSet = new Set<string>()
  for (const prod of CATALOG) {
    for (const f of prod.imageFiles) mappedSet.add(f)
    for (const v of prod.variants) {
      if (v.imageFile) mappedSet.add(v.imageFile)
    }
  }

  const missingOnDisk = [...mappedSet].filter((f) => !diskFiles.includes(f))
  const unmappedOnDisk = diskFiles.filter((f) => !mappedSet.has(f))
  if (missingOnDisk.length > 0) {
    throw new Error(`Missing files on disk: ${missingOnDisk.join(', ')}`)
  }
  if (unmappedOnDisk.length > 0) {
    console.warn(`Warning: unmapped files in jewellery-edited/: ${unmappedOnDisk.join(', ')}`)
  }
  console.log(`Verified ${mappedSet.size}/${diskFiles.length} curated photos across ${CATALOG.length} products.`)

  // Upload all mapped images to Vercel Blob (in parallel batches of 8)
  const filesToUpload = [...mappedSet].sort()
  const urlMap = new Map<string, string>()

  const BATCH_SIZE = 8
  for (let i = 0; i < filesToUpload.length; i += BATCH_SIZE) {
    const batch = filesToUpload.slice(i, i + BATCH_SIZE)
    await Promise.all(
      batch.map(async (filename) => {
        const buf = await fs.readFile(path.join(EDITED_DIR, filename))
        const blob = await put(`catalog/${filename}`, buf, {
          access: 'public',
          contentType: 'image/jpeg',
          addRandomSuffix: false,
          allowOverwrite: true,
        })
        urlMap.set(filename, blob.url)
      })
    )
    console.log(`Uploaded ${Math.min(i + BATCH_SIZE, filesToUpload.length)}/${filesToUpload.length} photos to Vercel Blob...`)
  }

  const db = getDb()

  // Remove old placeholder demo products
  const deletedDemo = await db
    .delete(products)
    .where(inArray(products.slug, OLD_DEMO_SLUGS))
    .returning({ slug: products.slug })
  console.log(`Removed ${deletedDemo.length} old placeholder products.`)

  // Upsert all 38 real Cath Burley products + variants
  let createdCount = 0
  let updatedCount = 0
  for (const item of CATALOG) {
    const imageUrls = item.imageFiles.map((f) => urlMap.get(f)!)
    const existing = await db.query.products.findFirst({
      where: eq(products.slug, item.slug),
    })

    let productId: string
    if (existing) {
      await db
        .update(products)
        .set({
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          category: item.category,
          materials: item.materials,
          dimensions: item.dimensions,
          pricePence: item.pricePence,
          images: imageUrls,
          featured: item.featured,
          published: true,
          sortOrder: item.sortOrder,
          updatedAt: new Date(),
        })
        .where(eq(products.id, existing.id))
      productId = existing.id
      updatedCount++
    } else {
      const [inserted] = await db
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
          images: imageUrls,
          featured: item.featured,
          published: true,
          sortOrder: item.sortOrder,
        })
        .returning()
      productId = inserted.id
      createdCount++
    }

    // Sync variants idempotently by SKU
    for (let idx = 0; idx < item.variants.length; idx++) {
      const v = item.variants[idx]
      const vImg = v.imageFile ? urlMap.get(v.imageFile) ?? null : null
      const existingVar = await db.query.variants.findFirst({
        where: eq(variants.sku, v.sku),
      })
      if (existingVar) {
        await db
          .update(variants)
          .set({
            productId,
            label: v.label,
            pricePence: v.pricePence ?? null,
            imageUrl: vImg,
            sortOrder: idx,
            updatedAt: new Date(),
          })
          .where(eq(variants.id, existingVar.id))
      } else {
        await db.insert(variants).values({
          productId,
          label: v.label,
          sku: v.sku,
          pricePence: v.pricePence ?? null,
          imageUrl: vImg,
          status: 'available',
          sortOrder: idx,
        })
      }
    }
  }

  console.log(`Catalog sync complete! Created: ${createdCount}, Updated: ${updatedCount}, Total live products: ${CATALOG.length}`)
}

main().catch((err) => {
  console.error('Import failed:', err)
  process.exit(1)
})
