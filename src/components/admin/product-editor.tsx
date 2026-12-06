'use client'

import { useState, type ChangeEvent, type FormEvent } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft,
  ImagePlus,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react'
import Link from 'next/link'
import {
  PRODUCT_CATEGORIES,
  VARIANT_STATUSES,
  type ProductCategory,
  type VariantStatus,
} from '@/db/schema'
import { CATEGORY_LABELS, slugify } from '@/lib/format'
import type { ProductWithVariants } from '@/lib/inventory'

interface EditableVariant {
  id?: string
  label: string
  sku: string
  pricePounds: string
  imageUrl: string
  status: VariantStatus
}

export function ProductEditor({
  product,
}: {
  product?: ProductWithVariants
}) {
  const router = useRouter()
  const isEditing = Boolean(product)

  const [title, setTitle] = useState(product?.title ?? '')
  const [slug, setSlug] = useState(product?.slug ?? '')
  const [slugTouched, setSlugTouched] = useState(Boolean(product))
  const [subtitle, setSubtitle] = useState(product?.subtitle ?? '')
  const [category, setCategory] = useState<ProductCategory>(
    (product?.category as ProductCategory) ?? 'necklaces'
  )
  const [pricePounds, setPricePounds] = useState(
    product ? (product.pricePence / 100).toFixed(2).replace(/\.00$/, '') : '48'
  )
  const [materials, setMaterials] = useState(
    product?.materials ?? 'Recycled 925 sterling silver'
  )
  const [dimensions, setDimensions] = useState(product?.dimensions ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [images, setImages] = useState<string[]>(product?.images ?? [])
  const [featured, setFeatured] = useState(product?.featured ?? true)
  const [published, setPublished] = useState(product?.published ?? true)
  const [madeToOrder, setMadeToOrder] = useState(product?.madeToOrder ?? false)

  const [variantRows, setVariantRows] = useState<EditableVariant[]>(
    product?.variants.length
      ? product.variants.map((v) => ({
          id: v.id,
          label: v.label,
          sku: v.sku,
          pricePounds:
            v.pricePence != null
              ? (v.pricePence / 100).toFixed(2).replace(/\.00$/, '')
              : '',
          imageUrl: v.imageUrl ?? '',
          status: v.status,
        }))
      : [
          {
            label: 'Standard',
            sku: '',
            pricePounds: '',
            imageUrl: '',
            status: 'available',
          },
        ]
  )

  const [bulkInput, setBulkInput] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadingVariantIdx, setUploadingVariantIdx] = useState<number | null>(
    null
  )
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleTitleChange(val: string) {
    setTitle(val)
    if (!slugTouched) {
      setSlug(slugify(val))
    }
  }

  async function uploadImageFile(file: File): Promise<string | null> {
    const form = new FormData()
    form.append('file', file)
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      body: form,
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || 'Image upload failed.')
      return null
    }
    return data.url as string
  }

  async function handleProductPhotosUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return
    setUploading(true)
    setError(null)
    try {
      const uploadedUrls: string[] = []
      for (const file of Array.from(files)) {
        const url = await uploadImageFile(file)
        if (url) uploadedUrls.push(url)
      }
      if (uploadedUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedUrls])
      }
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  async function handleVariantPhotoUpload(
    idx: number,
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingVariantIdx(idx)
    setError(null)
    try {
      const url = await uploadImageFile(file)
      if (url) {
        setVariantRows((prev) =>
          prev.map((row, i) => (i === idx ? { ...row, imageUrl: url } : row))
        )
      }
    } finally {
      setUploadingVariantIdx(null)
      e.target.value = ''
    }
  }

  function setAsCoverImage(url: string) {
    setImages((prev) => [url, ...prev.filter((u) => u !== url)])
  }

  function removeImage(url: string) {
    setImages((prev) => prev.filter((u) => u !== url))
  }

  function handleBulkAddVariants() {
    const labels = bulkInput
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    if (labels.length === 0) return

    setVariantRows((prev) => {
      const base =
        prev.length === 1 &&
        !prev[0].id &&
        (prev[0].label === 'Standard' || prev[0].label === 'One of a Kind')
          ? []
          : prev
      const existingSet = new Set(base.map((v) => v.label.toLowerCase()))
      const additions: EditableVariant[] = labels
        .filter((l) => !existingSet.has(l.toLowerCase()))
        .map((label) => ({
          label,
          sku: '',
          pricePounds: '',
          imageUrl: '',
          status: 'available',
        }))
      return [...base, ...additions]
    })
    setBulkInput('')
  }

  function addEmptyVariant() {
    setVariantRows((prev) => [
      ...prev,
      {
        label: '',
        sku: '',
        pricePounds: '',
        imageUrl: '',
        status: 'available',
      },
    ])
  }

  function updateVariant(idx: number, patch: Partial<EditableVariant>) {
    setVariantRows((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    )
  }

  function removeVariant(idx: number) {
    setVariantRows((prev) => prev.filter((_, i) => i !== idx))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const parsedPrice = Math.round(Number(pricePounds) * 100)
    if (!Number.isFinite(parsedPrice) || parsedPrice < 100) {
      setError('Please enter a valid price of at least £1.00.')
      return
    }

    const cleanedVariants = variantRows
      .filter((v) => v.label.trim().length > 0)
      .map((v, idx) => {
        const overridePence = v.pricePounds.trim()
          ? Math.round(Number(v.pricePounds) * 100)
          : null
        return {
          ...(v.id ? { id: v.id } : {}),
          label: v.label.trim(),
          ...(v.sku.trim() ? { sku: v.sku.trim() } : {}),
          pricePence:
            overridePence && Number.isFinite(overridePence)
              ? overridePence
              : null,
          imageUrl: v.imageUrl.trim() || null,
          status: v.status,
          sortOrder: idx,
        }
      })

    if (cleanedVariants.length === 0) {
      setError('Add at least one variant (e.g. "Standard" or letters).')
      return
    }

    setSaving(true)
    try {
      const payload = {
        title,
        slug: slug || slugify(title),
        subtitle,
        category,
        pricePence: parsedPrice,
        materials,
        dimensions,
        description,
        images,
        featured,
        published,
        madeToOrder,
        variants: cleanedVariants,
      }

      const endpoint = isEditing
        ? `/api/admin/products/${product!.id}`
        : '/api/admin/products'
      const method = isEditing ? 'PATCH' : 'POST'

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not save piece.')
        setSaving(false)
        return
      }

      router.push('/admin')
      router.refresh()
    } catch {
      setError('Network error while saving.')
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!product) return
    if (
      !window.confirm(
        `Delete "${product.title}" and all its variants permanently?`
      )
    ) {
      return
    }
    setDeleting(true)
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'DELETE',
    })
    if (res.ok) {
      router.push('/admin')
      router.refresh()
    } else {
      setError('Failed to delete piece.')
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-muted hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Pieces
          </Link>
          <h1 className="mt-2 font-serif text-3xl text-ink">
            {isEditing ? `Edit: ${product!.title}` : 'New Jewellery Piece'}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {isEditing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center gap-1.5 border border-red-200 px-4 py-2.5 text-xs uppercase tracking-[0.14em] text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="bg-ink px-6 py-2.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? 'Saving…' : isEditing ? 'Save Changes' : 'Create Piece'}
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: details & variants */}
        <div className="lg:col-span-8 space-y-8">
          {/* Basic Details */}
          <section className="border border-stone bg-white p-6 space-y-5">
            <h2 className="font-serif text-2xl text-ink">Piece Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Hand-Stamped Silver Letter Pendant"
                  className="mt-1.5 w-full border border-stone px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  URL Slug
                </label>
                <input
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    setSlug(e.target.value)
                  }}
                  placeholder="hand-stamped-silver-letter-pendant"
                  className="mt-1.5 w-full border border-stone px-3.5 py-2.5 text-sm font-mono focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as ProductCategory)
                  }
                  className="mt-1.5 w-full border border-stone bg-white px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  Default Price (£ GBP)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={pricePounds}
                  onChange={(e) => setPricePounds(e.target.value)}
                  className="mt-1.5 w-full border border-stone px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder='e.g. Recycled 925 Silver · 18" Trace Chain'
                  className="mt-1.5 w-full border border-stone px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  Materials
                </label>
                <input
                  type="text"
                  value={materials}
                  onChange={(e) => setMaterials(e.target.value)}
                  placeholder="Recycled 925 sterling silver"
                  className="mt-1.5 w-full border border-stone px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  Dimensions / Sizing
                </label>
                <input
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g. 12mm disc · UK Ring Size N"
                  className="mt-1.5 w-full border border-stone px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium uppercase tracking-[0.14em] text-ink">
                  Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell the story of how this piece was made..."
                  className="mt-1.5 w-full border border-stone px-3.5 py-2.5 text-sm focus:border-ink focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Variants (Stock = 1 each) */}
          <section className="border border-stone bg-white p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl text-ink">
                  Piece Variants
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Each variant represents 1 individual piece (e.g. letters A, C,
                  E or a single &ldquo;Standard&rdquo; entry).
                </p>
              </div>
              <button
                type="button"
                onClick={addEmptyVariant}
                className="inline-flex items-center gap-1.5 border border-stone px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-ink hover:border-ink cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" /> Add Row
              </button>
            </div>

            {/* Bulk Add Helper */}
            <div className="flex flex-col sm:flex-row gap-2 bg-linen/70 border border-stone/70 p-3.5">
              <div className="flex-1 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-brass shrink-0" />
                <input
                  type="text"
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                  placeholder="Quick bulk add: e.g. A, B, C, D, E, H, J, M, S"
                  className="w-full bg-white border border-stone px-3 py-1.5 text-xs focus:border-ink focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={handleBulkAddVariants}
                className="bg-ink px-4 py-1.5 text-xs uppercase tracking-[0.14em] text-ivory hover:bg-brass-dark transition-colors cursor-pointer shrink-0"
              >
                Add Letters / Variants
              </button>
            </div>

            <div className="space-y-3">
              {variantRows.map((row, idx) => (
                <div
                  key={row.id ?? `new-${idx}`}
                  className="grid grid-cols-12 gap-2.5 items-center border border-stone/70 bg-ivory/40 p-3"
                >
                  <div className="col-span-5 sm:col-span-3">
                    <label className="block text-[10px] uppercase tracking-wider text-muted">
                      Label
                    </label>
                    <input
                      type="text"
                      required
                      value={row.label}
                      onChange={(e) =>
                        updateVariant(idx, { label: e.target.value })
                      }
                      placeholder="e.g. A"
                      className="mt-0.5 w-full border border-stone bg-white px-2.5 py-1.5 text-xs focus:border-ink focus:outline-none"
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-3">
                    <label className="block text-[10px] uppercase tracking-wider text-muted">
                      Status
                    </label>
                    <select
                      value={row.status}
                      onChange={(e) =>
                        updateVariant(idx, {
                          status: e.target.value as VariantStatus,
                        })
                      }
                      className="mt-0.5 w-full border border-stone bg-white px-2 py-1.5 text-xs focus:border-ink focus:outline-none"
                    >
                      {VARIANT_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.charAt(0).toUpperCase() + st.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-3 sm:col-span-2">
                    <label className="block text-[10px] uppercase tracking-wider text-muted">
                      Price (£)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={row.pricePounds}
                      onChange={(e) =>
                        updateVariant(idx, { pricePounds: e.target.value })
                      }
                      placeholder="Default"
                      className="mt-0.5 w-full border border-stone bg-white px-2 py-1.5 text-xs focus:border-ink focus:outline-none"
                    />
                  </div>

                  <div className="col-span-9 sm:col-span-3 flex items-end gap-2">
                    {row.imageUrl ? (
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden border border-stone">
                        <Image
                          src={row.imageUrl}
                          alt={row.label}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                    ) : null}
                    <label className="flex-1 inline-flex items-center justify-center gap-1 border border-stone bg-white px-2 py-1.5 text-[11px] text-muted hover:text-ink hover:border-ink cursor-pointer">
                      <ImagePlus className="h-3.5 w-3.5" />
                      {uploadingVariantIdx === idx
                        ? 'Uploading…'
                        : row.imageUrl
                          ? 'Change'
                          : 'Photo'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleVariantPhotoUpload(idx, e)}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="col-span-3 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeVariant(idx)}
                      disabled={variantRows.length <= 1}
                      className="p-1.5 text-muted hover:text-red-700 disabled:opacity-30 cursor-pointer"
                      aria-label="Remove variant"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right column: visibility & Vercel Blob photos */}
        <div className="lg:col-span-4 space-y-6">
          <section className="border border-stone bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl text-ink">Visibility</h2>
            <label className="flex items-center gap-3 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              Published on storefront
            </label>
            <label className="flex items-center gap-3 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              Featured on homepage
            </label>
            <label className="flex items-start gap-3 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={madeToOrder}
                onChange={(e) => setMadeToOrder(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-ink"
              />
              <span>
                Made to order
                <span className="block text-[11px] text-muted">
                  Stays available after purchase, or shows an enquiry button when
                  marked Sold.
                </span>
              </span>
            </label>
          </section>

          <section className="border border-stone bg-white p-6 space-y-4">
            <div>
              <h2 className="font-serif text-2xl text-ink">Photos</h2>
              <p className="text-xs text-muted mt-0.5">
                Uploaded directly to Vercel Blob CDN. First photo is the cover.
              </p>
            </div>

            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-stone bg-ivory/50 p-6 text-center hover:border-ink transition-colors cursor-pointer">
              <Upload className="h-5 w-5 text-brass" />
              <span className="text-xs font-medium uppercase tracking-[0.14em] text-ink">
                {uploading ? 'Uploading to Blob…' : 'Upload Studio Photos'}
              </span>
              <span className="text-[11px] text-muted">
                JPEG, PNG, WebP · up to 10MB each
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploading}
                onChange={handleProductPhotosUpload}
                className="sr-only"
              />
            </label>

            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {images.map((url, idx) => (
                  <div
                    key={url}
                    className="group relative aspect-square overflow-hidden border border-stone bg-linen"
                  >
                    <Image
                      src={url}
                      alt={`Studio photo ${idx + 1}`}
                      fill
                      sizes="180px"
                      className="object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute top-1.5 left-1.5 bg-ink/85 px-2 py-0.5 text-[9px] uppercase tracking-wider text-ivory">
                        Cover
                      </span>
                    )}
                    <div className="absolute bottom-1.5 right-1.5 flex gap-1">
                      {idx !== 0 && (
                        <button
                          type="button"
                          onClick={() => setAsCoverImage(url)}
                          className="bg-white/90 p-1.5 text-ink hover:bg-ink hover:text-ivory transition-colors cursor-pointer"
                          title="Set as cover image"
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(url)}
                        className="bg-white/90 p-1.5 text-red-700 hover:bg-red-700 hover:text-white transition-colors cursor-pointer"
                        title="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </form>
  )
}
