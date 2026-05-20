export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { jsonOk, jsonError, withAdmin, badRequest } from '@/lib/api'
import { generateId, slugify } from '@/lib/utils'
import type { Project } from '@/types'

const COLLECTION = 'projects'

/* ------------------------------------------------------------------ */
/*  GET /api/projects                                                  */
/* ------------------------------------------------------------------ */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const featured = searchParams.get('featured')
    const status = searchParams.get('status')

    let query = adminDb.collection(COLLECTION) as FirebaseFirestore.Query

    if (status) query = query.where('status', '==', status)
    if (featured === 'true') query = query.where('featured', '==', true)

    // Compound index байхгүй үед alphabetical sort алдаа гаргаж болзошгүй,
    // тийм учраас memory talas зөөж эрэмбэлнэ.
    const snapshot = await query.get()
    const projects = snapshot.docs
      .map((d) => d.data() as Project)
      .sort((a, b) => {
        const orderDiff = (a.order ?? 999) - (b.order ?? 999)
        if (orderDiff !== 0) return orderDiff
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

    return jsonOk(projects)
  } catch (error) {
    console.error('GET /api/projects:', error)
    return jsonError('Failed to fetch projects')
  }
}

/* ------------------------------------------------------------------ */
/*  POST /api/projects   (admin only)                                  */
/* ------------------------------------------------------------------ */
export const POST = withAdmin(async (request) => {
  try {
    const body = await request.json()

    if (!body.title || !body.description) {
      return badRequest('Title and description are required')
    }

    const now = new Date().toISOString()
    const id = generateId('prj')
    const slug = body.slug?.trim() || slugify(body.title)

    const project: Project = {
      id,
      title: body.title.trim(),
      slug,
      description: body.description.trim(),
      longDescription: body.longDescription || '',
      tags: Array.isArray(body.tags) ? body.tags : [],
      techStack: Array.isArray(body.techStack) ? body.techStack : [],
      imageUrl: body.imageUrl || '',
      images: Array.isArray(body.images) ? body.images : [],
      liveUrl: body.liveUrl || '',
      githubUrl: body.githubUrl || '',
      featured: Boolean(body.featured),
      status: body.status || 'draft',
      category: body.category || 'Web App',
      order: Number(body.order ?? 0),
      createdAt: now,
      updatedAt: now,
    }

    await adminDb.collection(COLLECTION).doc(id).set(project)
    return jsonOk(project, 'Project created')
  } catch (error) {
    console.error('POST /api/projects:', error)
    return jsonError('Failed to create project')
  }
})
