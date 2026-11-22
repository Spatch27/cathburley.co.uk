import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getStripe } from '@/lib/stripe'
import { releaseReservationBySession } from '@/lib/inventory'

const releaseSchema = z.object({
  sessionId: z.string().min(10),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = releaseSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid sessionId' }, { status: 400 })
    }

    const stripe = getStripe()
    const session = await stripe.checkout.sessions.retrieve(
      parsed.data.sessionId
    )

    if (session.payment_status === 'paid') {
      return NextResponse.json({ released: 0, status: 'already_paid' })
    }

    if (session.status === 'open') {
      await stripe.checkout.sessions.expire(session.id).catch(() => {})
    }

    const released = await releaseReservationBySession(session.id)
    return NextResponse.json({ released })
  } catch (err) {
    console.error('Release reservation error:', err)
    return NextResponse.json(
      { error: 'Unable to release reservation' },
      { status: 500 }
    )
  }
}
