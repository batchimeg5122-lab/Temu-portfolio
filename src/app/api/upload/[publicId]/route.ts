export const dynamic = 'force-dynamic'

import { jsonOk, jsonError, withAdmin } from '@/lib/api'
import { deleteFile } from '@/lib/cloudinary'

export const DELETE = withAdmin<{ publicId: string }>(async (_request, { params }) => {
  try {
    const publicId = decodeURIComponent(params.publicId)
    const result = await deleteFile(publicId)
    if (!result.success) return jsonError(result.error ?? 'Delete failed')
    return jsonOk(null, 'File deleted')
  } catch (error) {
    console.error('DELETE /api/upload/[publicId]:', error)
    return jsonError('Delete failed')
  }
})
