export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { jsonOk, jsonError, withAdmin } from '@/lib/api'

const COLLECTION = 'about'
const DOC_ID = 'main'

/* ------------------------------------------------------------------ */
/*  GET — public                                                       */
/* ------------------------------------------------------------------ */
export async function GET() {
  try {
    const doc = await adminDb.collection(COLLECTION).doc(DOC_ID).get()
    if (!doc.exists) return jsonOk(null)
    return jsonOk({ id: doc.id, ...doc.data() })
  } catch (error) {
    console.error('GET /api/about:', error)
    return jsonError('Failed to fetch about data')
  }
}

/* ------------------------------------------------------------------ */
/*  PUT — admin                                                        */
/* ------------------------------------------------------------------ */
export const PUT = withAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json()
    const data = { ...body, updatedAt: new Date().toISOString() }
    delete data.id

    await adminDb.collection(COLLECTION).doc(DOC_ID).set(data, { merge: true })
    return jsonOk(data, 'About page updated')
  } catch (error) {
    console.error('PUT /api/about:', error)
    return jsonError('Failed to update about data')
  }
})
