import Link from 'next/link'
import {
  formatGBP,
  FREE_SHIPPING_THRESHOLD_PENCE,
  ROYAL_MAIL_SPECIAL_DELIVERY_PENCE,
  ROYAL_MAIL_TRACKED_48_PENCE,
} from '@/lib/format'

export const metadata = {
  title: 'Studio, Delivery & Care',
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 pt-14 pb-20 space-y-16">
      <section>
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          The Maker
        </p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-ink">
          Cath Burley Jewellery
        </h1>
        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted">
          <p>
            Every piece at Cath Burley Jewellery is crafted by hand in small
            studio batches in the UK. Working predominantly with recycled 925
            sterling silver, warm gold accents, and carefully sourced natural
            stones, each design embraces gentle hammered textures and organic
            forms.
          </p>
          <p>
            Because every pendant, ring, and pair of earrings is individually
            shaped and stamped at the bench, pieces are offered as true
            one-of-a-kind originals. Once a piece or specific stamped letter has
            found its home, it is marked sold until the next studio release.
          </p>
        </div>
      </section>

      <section id="delivery" className="pt-12 border-t border-stone">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          Postage &amp; Policies
        </p>
        <h2 className="mt-2 font-serif text-3xl text-ink">
          UK Delivery &amp; Returns
        </h2>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted">
          <p>
            All available pieces are ready to post and dispatched within 2–3
            working days in a cotton-lined presentation box:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-ink">Royal Mail Tracked 48:</strong>{' '}
              {formatGBP(ROYAL_MAIL_TRACKED_48_PENCE)} (complimentary on orders
              over {formatGBP(FREE_SHIPPING_THRESHOLD_PENCE)}).
            </li>
            <li>
              <strong className="text-ink">
                Royal Mail Special Delivery Guaranteed (Insured):
              </strong>{' '}
              {formatGBP(ROYAL_MAIL_SPECIAL_DELIVERY_PENCE)} — next-working-day
              tracked and fully insured delivery once dispatched.
            </li>
          </ul>
          <p>
            If you change your mind, unworn pieces (excluding pierced earrings
            for hygiene reasons) may be returned within 14 days of delivery in
            their original packaging. Please email us before posting a return.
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
              Store in its gift box or a closed pouch away from humidity when
              not being worn.
            </li>
            <li>
              Gently buff with the included silver polishing cloth to restore
              lustre (take care around satin finishes and gemstones).
            </li>
          </ul>
        </div>
      </section>

      <div className="pt-8 border-t border-stone">
        <Link
          href="/shop"
          className="inline-block bg-ink px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark transition-colors"
        >
          Browse Available Pieces
        </Link>
      </div>
    </div>
  )
}
