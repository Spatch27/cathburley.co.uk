import Image from 'next/image'
import Link from 'next/link'
import { ExternalLink, Instagram, Mail, MapPin } from 'lucide-react'
import {
  formatGBP,
  FREE_SHIPPING_THRESHOLD_PENCE,
  ROYAL_MAIL_SPECIAL_DELIVERY_PENCE,
  ROYAL_MAIL_TRACKED_48_PENCE,
} from '@/lib/format'

export const metadata = {
  title: 'About, Delivery & Care',
  description:
    'Meet Cath Burley, East Devon jewellery maker working in sterling silver, brass, and 24ct gold plate. UK Royal Mail delivery, jewellery care, stockist at The Treasury in Budleigh Salterton, and privacy info.',
  alternates: {
    canonical: '/about',
  },
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-14 pb-20 space-y-16">
      {/* Intro & Portrait */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-7">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
            The Maker
          </p>
          <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-ink">
            Cath Burley Jewellery
          </h1>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
            <p>
              I work with silver, brass and 24ct gold plate, all individually
              made in my workshop in beautiful East Devon.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-6 text-sm text-ink">
            <a
              href="mailto:cathburley@live.co.uk"
              className="link-editorial inline-flex items-center gap-2 hover:text-brass"
            >
              <Mail className="h-4 w-4 text-brass stroke-[1.5]" />
              cathburley@live.co.uk
            </a>
            <a
              href="https://instagram.com/cathburleyjewellery"
              target="_blank"
              rel="noopener noreferrer"
              className="link-editorial inline-flex items-center gap-2 hover:text-brass"
            >
              <Instagram className="h-4 w-4 text-brass stroke-[1.5]" />
              @cathburleyjewellery
            </a>
          </div>
        </div>

        <div className="md:col-span-5">
          <div className="relative aspect-[5/6] overflow-hidden bg-linen border border-stone/70">
            <Image
              src="/images/about-cath-portrait.jpg"
              alt="Cath Burley smiling and wearing her handmade silver bracelets"
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 380px"
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* East Devon Coastal Photo */}
      <section>
        <figure>
          <div className="relative aspect-[3/2] overflow-hidden bg-linen border border-stone/70">
            <Image
              src="/images/about-east-devon-beach.jpg"
              alt="Cath Burley and her dog on Exmouth Beach in East Devon"
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 text-xs tracking-[0.12em] uppercase text-muted">
            East Devon · Exmouth Beach
          </figcaption>
        </figure>
      </section>

      <section id="delivery" className="pt-12 border-t border-stone">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          UK Delivery &amp; Returns
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ink">
          Delivery &amp; Returns
        </h2>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
          <p>
            All available pieces are ready to post and sent within 2–3 working
            days in a presentation box:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-ink">Royal Mail Tracked 48:</strong>{' '}
              {formatGBP(ROYAL_MAIL_TRACKED_48_PENCE)} (free on orders over{' '}
              {formatGBP(FREE_SHIPPING_THRESHOLD_PENCE)}).
            </li>
            <li>
              <strong className="text-ink">
                Royal Mail Special Delivery Guaranteed (Insured):
              </strong>{' '}
              {formatGBP(ROYAL_MAIL_SPECIAL_DELIVERY_PENCE)} — next-working-day
              tracked and fully insured delivery once posted.
            </li>
          </ul>
          <p>
            If you change your mind, unworn pieces (excluding pierced earrings
            for hygiene reasons) may be returned within 14 days of delivery in
            their original packaging. Please email{' '}
            <a
              href="mailto:cathburley@live.co.uk"
              className="link-editorial text-ink hover:text-brass"
            >
              cathburley@live.co.uk
            </a>{' '}
            before posting a return.
          </p>
        </div>
      </section>

      <section id="care" className="pt-12 border-t border-stone">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          Looking After Your Piece
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ink">Jewellery Care</h2>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
          <p>
            Sterling silver naturally develops a soft patina over time. To keep
            your jewellery looking its best:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              Remove before swimming, showering, or applying perfumes and
              lotions.
            </li>
            <li>
              Store in its box or a closed pouch away from humidity when not
              being worn.
            </li>
          </ul>
        </div>
      </section>

      <section id="contact" className="pt-12 border-t border-stone">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          Get in Touch &amp; Stockist
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ink">
          Contact &amp; Stockist
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          If you have a question about a piece, sizing, or an order, please get
          in touch — or browse a selection of my jewellery in person in Budleigh
          Salterton.
        </p>
        <div className="mt-5 flex flex-col gap-3 text-sm text-ink">
          <a
            href="mailto:cathburley@live.co.uk"
            className="link-editorial w-fit inline-flex items-center gap-2 hover:text-brass"
          >
            <Mail className="h-4 w-4 text-brass stroke-[1.5]" />
            cathburley@live.co.uk
          </a>
          <a
            href="https://instagram.com/cathburleyjewellery"
            target="_blank"
            rel="noopener noreferrer"
            className="link-editorial w-fit inline-flex items-center gap-2 hover:text-brass"
          >
            <Instagram className="h-4 w-4 text-brass stroke-[1.5]" />
            @cathburleyjewellery
          </a>
          <a
            href="https://www.the-treasury.co.uk/"
            target="_blank"
            rel="noopener noreferrer"
            className="link-editorial w-fit inline-flex items-center gap-2 hover:text-brass"
          >
            <MapPin className="h-4 w-4 text-brass stroke-[1.5]" />
            Also available at The Treasury, Budleigh Salterton
            <ExternalLink className="h-3.5 w-3.5 text-muted" />
          </a>
        </div>
      </section>

      <section id="privacy" className="pt-12 border-t border-stone">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          Your Data
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ink">Privacy Notice</h2>
        <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
          <p>
            Payments are processed securely by Stripe — I never see or store
            your card details.
          </p>
          <p>
            Your name, email address, phone number, and delivery address are
            only used to confirm and post your order, or to reply if you email
            me. Your details are never sold or shared for marketing. You can
            email{' '}
            <a
              href="mailto:cathburley@live.co.uk"
              className="link-editorial text-ink hover:text-brass"
            >
              cathburley@live.co.uk
            </a>{' '}
            at any time to request access to or deletion of your order details.
          </p>
          <p>
            <strong className="text-ink">Cookies &amp; browser storage:</strong>{' '}
            This website does not use advertising, analytics, or tracking
            cookies. Your shopping bag is stored locally in your browser so your
            chosen pieces stay in your bag as you browse. When you proceed to
            checkout, Stripe uses strictly necessary security and
            fraud-prevention cookies on{' '}
            <span className="text-ink">checkout.stripe.com</span> to process
            your payment safely.
          </p>
        </div>
      </section>

      <div className="pt-8 border-t border-stone">
        <Link
          href="/shop"
          className="btn-primary inline-block bg-ink px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark"
        >
          Browse Jewellery
        </Link>
      </div>
    </div>
  )
}
