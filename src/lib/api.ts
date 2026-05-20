import { NextRequest, NextResponse } from 'next/server'
import { adminAuth } from './firebase-admin'

// ===================================================
// Response helpers
// ===================================================
export function jsonOk<T>(data: T, message?: string) {
  return NextResponse.json({ success: true, data, ...(message && { message }) })
}

export function jsonError(error: string, status = 500, extra?: Record<string, unknown>) {
  return NextResponse.json({ success: false, error, ...extra }, { status })
}

export const unauthorized = (msg?: string) => jsonError(msg ?? 'Unauthorized', 401)
export const forbidden = (msg?: string) => jsonError(msg ?? 'Forbidden', 403)
export const notFound = (msg?: string) => jsonError(msg ?? 'Not found', 404)
export const badRequest = (msg?: string) => jsonError(msg ?? 'Bad request', 400)

// ===================================================
// Auth verification
// ===================================================
export interface AuthResult {
  authenticated: boolean
  uid?: string
  email?: string
  error?: string
}

/**
 * Bearer token-ийг шалгаж, ADMIN_EMAIL-тэй тааруулна.
 */
export async function verifyAdmin(request: NextRequest): Promise<AuthResult> {
  const authHeader = request.headers.get('Authorization')

  if (!authHeader?.startsWith('Bearer ')) {
    return { authenticated: false, error: 'No token provided' }
  }

  const token = authHeader.slice(7)

  try {
    const decoded = await adminAuth.verifyIdToken(token)

    const adminEmail = process.env.ADMIN_EMAIL
    if (adminEmail && decoded.email !== adminEmail) {
      return { authenticated: false, error: 'Not an admin user' }
    }

    return { authenticated: true, uid: decoded.uid, email: decoded.email }
  } catch {
    return { authenticated: false, error: 'Invalid or expired token' }
  }
}

/**
 * Convenience wrapper: тогтсон handler-ыг admin-ийн дараа дуудна.
 *   export const POST = withAdmin(async (req, { auth }) => { ... })
 */
type HandlerCtx<T> = { auth: Required<Pick<AuthResult, 'uid' | 'email'>>; params: T }
type Handler<T> = (req: NextRequest, ctx: HandlerCtx<T>) => Promise<NextResponse> | NextResponse

export function withAdmin<T = Record<string, string>>(handler: Handler<T>) {
  return async (req: NextRequest, route: { params: T }) => {
    const auth = await verifyAdmin(req)
    if (!auth.authenticated) return unauthorized(auth.error)
    return handler(req, {
      auth: { uid: auth.uid!, email: auth.email! },
      params: route.params,
    })
  }
}
