export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { jsonOk, jsonError, notFound, withAdmin } from '@/lib/api'
import type { Project } from '@/types'

const COLLECTION = 'projects'

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */
async function findByIdOrSlug(idOrSlug: string): Promise<Project | null> {
  // 1) by id
  const byId = await adminDb.collection(COLLECTION).doc(idOrSlug).get()
  if (byId.exists) return byId.data() as Project

  // 2) by slug
  const bySlug = await adminDb
    .collection(COLLECTION)
    .where('slug', '==', idOrSlug)
    .limit(1)
    .get()
  if (!bySlug.empty) return bySlug.docs[0].data() as Project

  return null
}

/* ------------------------------------------------------------------ */
/*  GET                                                                */
/* ------------------------------------------------------------------ */
export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const project = await findByIdOrSlug(params.id)
    if (!project) return notFound('Project not found')
    return jsonOk(project)
  } catch (error) {
    console.error('GET /api/projects/[id]:', error)
    return jsonError('Failed to fetch project')
  }
}

/* ------------------------------------------------------------------ */
/*  PUT (full replace)                                                 */
/* ------------------------------------------------------------------ */
export const PUT = withAdmin<{ id: string }>(async (request, { params }) => {
  try {
    const body = await request.json()
    const updates = { ...body, updatedAt: new Date().toISOString() }
    delete updates.id

    await adminDb.collection(COLLECTION).doc(params.id).update(updates)
    const updated = await adminDb.collection(COLLECTION).doc(params.id).get()
    return jsonOk(updated.data(), 'Project updated')
  } catch (error) {
    console.error('PUT /api/projects/[id]:', error)
    return jsonError('Failed to update project')
  }
})

/* ------------------------------------------------------------------ */
/*  PATCH (partial)                                                    */
/* ------------------------------------------------------------------ */
export const PATCH = withAdmin<{ id: string }>(async (request, { params }) => {
  try {
    const body = await request.json()
    delete body.id
    await adminDb
      .collection(COLLECTION)
      .doc(params.id)
      .update({ ...body, updatedAt: new Date().toISOString() })
    return jsonOk(null, 'Project patched')
  } catch (error) {
    console.error('PATCH /api/projects/[id]:', error)
    return jsonError('Failed to patch project')
  }
})

/* ------------------------------------------------------------------ */
/*  DELETE                                                             */
/* ------------------------------------------------------------------ */
export const DELETE = withAdmin<{ id: string }>(async (_request, { params }) => {
  try {
    await adminDb.collection(COLLECTION).doc(params.id).delete()
    return jsonOk(null, 'Project deleted')
  } catch (error) {
    console.error('DELETE /api/projects/[id]:', error)
    return jsonError('Failed to delete project')
  }
})
