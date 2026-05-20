export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { jsonOk, jsonError, badRequest, withAdmin } from '@/lib/api'
import cloudinary, { CLOUDINARY_FOLDERS, listFiles } from '@/lib/cloudinary'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

/* ------------------------------------------------------------------ */
/*  GET — media library list                                           */
/* ------------------------------------------------------------------ */
export const GET = withAdmin(async () => {
  try {
    const result = await listFiles('portfolio')
    if (!result.success) return jsonError(result.error ?? 'Failed to fetch media')

    const files = result.data!.map((r) => ({
      id: r.asset_id as string,
      publicId: r.public_id as string,
      url: r.url as string,
      secureUrl: r.secure_url as string,
      format: r.format as string,
      width: r.width as number | undefined,
      height: r.height as number | undefined,
      bytes: r.bytes as number,
      resourceType: r.resource_type as string,
      folder: r.folder as string | undefined,
      createdAt: r.created_at as string,
    }))
    return jsonOk(files)
  } catch (error) {
    console.error('GET /api/upload:', error)
    return jsonError('Failed to fetch media')
  }
})

/* ------------------------------------------------------------------ */
/*  POST — upload a file                                               */
/* ------------------------------------------------------------------ */
export const POST = withAdmin(async (request: NextRequest) => {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    const missing = [
      !cloudName && 'NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME',
      !apiKey && 'CLOUDINARY_API_KEY',
      !apiSecret && 'CLOUDINARY_API_SECRET',
    ]
      .filter(Boolean)
      .join(', ')
    return jsonError(`Missing Cloudinary config: ${missing}`)
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || CLOUDINARY_FOLDERS.MEDIA

    if (!file) return badRequest('No file provided')
    if (file.size > MAX_FILE_SIZE) return badRequest('File too large (max 10MB)')

    const buf = Buffer.from(await file.arrayBuffer())
    const dataUri = `data:${file.type};base64,${buf.toString('base64')}`

    const result = await cloudinary.uploader.upload(dataUri, {
      folder,
      resource_type: 'auto',
      use_filename: false,
      unique_filename: true,
      overwrite: false,
    })
    return jsonOk(result, 'Uploaded')
  } catch (error: unknown) {
    const err = error as { message?: string; http_code?: number }
    console.error('Upload error:', err)
    if (err?.http_code === 403 || err?.http_code === 401) {
      return jsonError(
        `Cloudinary auth failed (HTTP ${err.http_code}). Check API key/secret in .env.local.`,
      )
    }
    return jsonError(`Upload failed: ${err?.message || 'Unknown error'}`)
  }
})
