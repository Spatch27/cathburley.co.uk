import { NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { metric } from '@vercel/functions'
import { isAdminAuthenticated } from '@/lib/auth'

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
])
const MAX_BYTES = 10 * 1024 * 1024 // 10MB

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await req.formData()
    const file = formData.get('file')

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 })
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPEG, PNG, WebP, or AVIF images are allowed.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image must be smaller than 10MB.' },
        { status: 400 }
      )
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-').toLowerCase()
    const blob = await put(`products/${safeName}`, file, {
      access: 'public',
      addRandomSuffix: true,
    })

    metric('admin.media.upload', 1, { outcome: 'success' })
    return NextResponse.json({ url: blob.url })
  } catch (err) {
    metric('admin.media.upload', 1, { outcome: 'error' })
    console.error('Blob upload error:', err)
    return NextResponse.json(
      { error: 'Failed to upload image.' },
      { status: 500 }
    )
  }
}
