import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
})

export default cloudinary

export const CLOUDINARY_FOLDERS = {
  PROJECTS: 'portfolio/projects',
  AVATAR: 'portfolio/avatar',
  MEDIA: 'portfolio/media',
  RESUME: 'portfolio/resume',
} as const

export async function uploadFile(
  fileDataUri: string,
  folder: string,
  options: Record<string, unknown> = {},
): Promise<{ success: true; data: UploadApiResponse } | { success: false; error: string }> {
  try {
    const result = await cloudinary.uploader.upload(fileDataUri, {
      folder,
      resource_type: 'auto',
      use_filename: false,
      unique_filename: true,
      overwrite: false,
      ...options,
    })
    return { success: true, data: result }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Upload failed'
    console.error('Cloudinary upload error:', msg)
    return { success: false, error: msg }
  }
}

export async function deleteFile(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'image') {
  try {
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType })
    return { success: true, data: result }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Delete failed'
    console.error('Cloudinary delete error:', msg)
    return { success: false, error: msg }
  }
}

export async function listFiles(folder: string, max = 50) {
  try {
    const result = await cloudinary.search
      .expression(`folder:${folder}`)
      .sort_by('created_at', 'desc')
      .max_results(max)
      .execute()
    return { success: true, data: result.resources as Record<string, unknown>[] }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'List failed'
    console.error('Cloudinary list error:', msg)
    return { success: false, error: msg }
  }
}
