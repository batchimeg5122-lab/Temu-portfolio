export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { jsonOk, jsonError, notFound, badRequest, unauthorized, verifyAdmin } from '@/lib/api'
import {
  appendMessage,
  deleteThread,
  getMessages,
  getThread,
  markThreadRead,
  sanitizeForGuest,
  updateThread,
} from '@/lib/threads'

/**
 * Бүх endpoint-ууд хоёр төрлийн хэрэглэгчийг дэмжинэ:
 *   1) Admin    — Bearer ID token-аар.
 *   2) Guest    — query param эсвэл header дахь `accessToken`-оор.
 *
 * Зочин зөвхөн өөрийн thread-тэй харьцаж чадна (token-р шалгана).
 */
async function authorize(request: NextRequest, threadId: string) {
  const adminAuth = await verifyAdmin(request)
  if (adminAuth.authenticated) return { role: 'admin' as const }

  // Guest auth: accessToken-ийг шалгана
  const url = new URL(request.url)
  const tokenFromQuery = url.searchParams.get('token')
  const tokenFromHeader = request.headers.get('x-thread-token')
  const token = tokenFromHeader || tokenFromQuery
  if (!token) return { role: null }

  const thread = await getThread(threadId)
  if (!thread || thread.accessToken !== token) return { role: null }

  return { role: 'guest' as const, thread }
}

/* ------------------------------------------------------------------ */
/*  GET — thread + бүх мессеж                                          */
/* ------------------------------------------------------------------ */
export async function GET(
  request: NextRequest,
  { params }: { params: { threadId: string } },
) {
  try {
    const access = await authorize(request, params.threadId)
    if (!access.role) return unauthorized('Invalid access token')

    const thread = await getThread(params.threadId)
    if (!thread) return notFound('Conversation not found')

    const messages = await getMessages(params.threadId)

    // Open хийсэн талын unread-ийг тэглэнэ
    await markThreadRead(params.threadId, access.role)

    // Admin бол бүх мэдээллийг харна, guest бол accessToken-ийг нуунa.
    const safeThread = access.role === 'admin' ? thread : sanitizeForGuest(thread)

    return jsonOk({
      thread: safeThread,
      messages,
    })
  } catch (error) {
    console.error('GET /api/conversations/[id]:', error)
    return jsonError('Failed to load conversation')
  }
}

/* ------------------------------------------------------------------ */
/*  POST — шинэ мессеж нэмэх (guest эсвэл admin)                       */
/* ------------------------------------------------------------------ */
export async function POST(
  request: NextRequest,
  { params }: { params: { threadId: string } },
) {
  try {
    const access = await authorize(request, params.threadId)
    if (!access.role) return unauthorized('Invalid access token')

    const body = await request.json()
    const text: string = body.body?.toString() ?? body.message?.toString() ?? ''
    if (!text.trim()) return badRequest('Message body required')
    if (text.length > 5000) return badRequest('Message too long')

    const msg = await appendMessage(params.threadId, access.role, text)
    return jsonOk(msg, 'Message sent')
  } catch (error) {
    console.error('POST /api/conversations/[id]:', error)
    return jsonError('Failed to send message')
  }
}

/* ------------------------------------------------------------------ */
/*  PATCH — star / archive (admin only)                                */
/* ------------------------------------------------------------------ */
export async function PATCH(
  request: NextRequest,
  { params }: { params: { threadId: string } },
) {
  const auth = await verifyAdmin(request)
  if (!auth.authenticated) return unauthorized(auth.error)
  try {
    const body = await request.json()
    await updateThread(params.threadId, body)
    return jsonOk(null, 'Updated')
  } catch (error) {
    console.error('PATCH /api/conversations/[id]:', error)
    return jsonError('Failed to update')
  }
}

/* ------------------------------------------------------------------ */
/*  DELETE — admin only                                                */
/* ------------------------------------------------------------------ */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { threadId: string } },
) {
  const auth = await verifyAdmin(request)
  if (!auth.authenticated) return unauthorized(auth.error)
  try {
    await deleteThread(params.threadId)
    return jsonOk(null, 'Conversation deleted')
  } catch (error) {
    console.error('DELETE /api/conversations/[id]:', error)
    return jsonError('Failed to delete')
  }
}
