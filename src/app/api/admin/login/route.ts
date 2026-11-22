import { NextResponse } from 'next/server'
import { z } from 'zod'
import { setAdminSessionCookie, verifyPassword } from '@/lib/auth'

const loginSchema = z.object({
  password: z.string().min(1),
})

export async function POST(req: Request) {
  try {
    if (!process.env.ADMIN_PASSWORD) {
      return NextResponse.json(
        { error: 'ADMIN_PASSWORD is not configured on the server.' },
        { status: 500 }
      )
    }

    const body = await req.json()
    const parsed = loginSchema.safeParse(body)
    if (!parsed.success || !verifyPassword(parsed.data.password)) {
      return NextResponse.json(
        { error: 'Incorrect password.' },
        { status: 401 }
      )
    }

    await setAdminSessionCookie()
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('Admin login error:', err)
    return NextResponse.json({ error: 'Login failed.' }, { status: 500 })
  }
}
