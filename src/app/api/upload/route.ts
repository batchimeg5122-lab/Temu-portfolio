import { NextRequest } from 'next/server'
import { verifyAuthToken, successResponse, errorResponse, unauthorizedResponse } from '@/lib/auth'
import cloudinary, { CLOUDINARY_FOLDERS, getCloudinaryImages } from '@/lib/cloudinary'

// GET - list all media files
export async function GET(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const result = await getCloudinaryImages('portfolio')
    if (!result.success) return errorResponse('Failed to fetch media')

    // Transform cloudinary resources to MediaFile format
    const files = (result.data as Record<string, unknown>[]).map((r) => ({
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

    return successResponse(files)
  } catch (error) {
    console.error('GET /api/upload error:', error)
    return errorResponse('Failed to fetch media')
  }
}

// POST - upload a file
export async function POST(request: NextRequest) {
  const auth = await verifyAuthToken(request)
  if (!auth.authenticated) return unauthorizedResponse(auth.error)

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || CLOUDINARY_FOLDERS.MEDIA

    if (!file) return errorResponse('No file provided', 400)

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = `data:${file.type};base64,${buffer.toString('base64')}`

    const result = await cloudinary.uploader.upload(base64, {
      folder,
      resource_type: 'auto',
    })

    return successResponse(result, 'File uploaded successfully')
  } catch (error) {
    console.error('POST /api/upload error:', error)
    return errorResponse('Upload failed')
  }
}
