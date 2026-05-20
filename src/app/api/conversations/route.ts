export const dynamic = 'force-dynamic'

import { jsonOk, jsonError, withAdmin } from '@/lib/api'
import { listAllThreads } from '@/lib/threads'

/**
 * GET /api/conversations  (admin only)
 * Бүх thread-ын метадата буцаах (сүүлийн мессеж, unread тоо, гэх мэт).
 */
export const GET = withAdmin(async () => {
  try {
    const threads = await listAllThreads()
    return jsonOk(threads)
  } catch (error) {
    console.error('GET /api/conversations:', error)
    return jsonError('Failed to fetch conversations')
  }
})
