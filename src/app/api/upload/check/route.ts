export const dynamic = 'force-dynamic'

import { NextResponse } from 'next/server'
import { v2 as cloudinary } from 'cloudinary'

/**
 * GET /api/upload/check
 * 1×1 PNG-ийг туршаар upload хийгээд устгах замаар Cloudinary эрх,
 * config зөв эсэхийг шалгана.
 */
export async function GET() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  const env = {
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: cloudName ? `✅ "${cloudName}"` : '❌ MISSING',
    CLOUDINARY_API_KEY: apiKey ? `✅ "${apiKey.slice(0, 6)}…"` : '❌ MISSING',
    CLOUDINARY_API_SECRET: apiSecret ? `✅ "${apiSecret.slice(0, 4)}…"` : '❌ MISSING',
  }

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json({ success: false, error: 'Missing env vars', env })
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })

  const tinyPng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

  try {
    const result = await cloudinary.uploader.upload(tinyPng, {
      folder: 'portfolio/_test',
      public_id: `test_${Date.now()}`,
      resource_type: 'image',
    })
    await cloudinary.uploader.destroy(result.public_id).catch(() => null)
    return NextResponse.json({
      success: true,
      message: '✅ Cloudinary configured correctly',
      env,
    })
  } catch (error: unknown) {
    const err = error as { message?: string; http_code?: number; error?: { message?: string } }
    return NextResponse.json({
      success: false,
      error: `Test failed (HTTP ${err?.http_code ?? '?'}): ${err?.error?.message || err?.message}`,
      env,
      fix:
        err?.http_code === 403 || err?.http_code === 401
          ? 'Check your API key has Upload/Write enabled at console.cloudinary.com'
          : 'Verify your Cloudinary account status.',
    })
  }
}
