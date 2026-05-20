import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Бодит auth check нь client дээр (admin layout) болон server дээр
 * (API route) хоёр давхар явагдана. Энд зүгээр л бэлэн байгаагаа
 * тэмдэглээд цааш дамжуулна.
 */
export function middleware(_request: NextRequest) {
  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
