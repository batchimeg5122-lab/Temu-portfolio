export const dynamic = 'force-dynamic'

import { adminDb } from '@/lib/firebase-admin'
import { jsonOk, jsonError, withAdmin } from '@/lib/api'
import type { Project, ConversationThread, DashboardStats } from '@/types'

export const GET = withAdmin(async () => {
  try {
    const [projectsSnap, threadsSnap] = await Promise.all([
      adminDb.collection('projects').get(),
      adminDb.collection('conversations').get(),
    ])

    const projects = projectsSnap.docs.map((d) => d.data() as Project)
    const threads = threadsSnap.docs.map((d) => d.data() as ConversationThread)

    const recentProjects = [...projects]
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      .slice(0, 5)
      .map((p) => ({ id: p.id, title: p.title, status: p.status, updatedAt: p.updatedAt }))

    const recentThreads = [...threads]
      .sort((a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime())
      .slice(0, 5)
      .map((t) => ({
        id: t.id,
        guestName: t.guestName,
        subject: t.subject,
        lastMessageAt: t.lastMessageAt,
        unreadByAdmin: t.unreadByAdmin,
      }))

    const stats: DashboardStats = {
      totalProjects: projects.length,
      publishedProjects: projects.filter((p) => p.status === 'published').length,
      totalThreads: threads.length,
      unreadThreads: threads.filter((t) => t.unreadByAdmin > 0).length,
      totalMedia: 0, // Cloudinary дуудлага хийхгүй (стат хурдан байх)
      recentProjects,
      recentThreads,
    }

    return jsonOk(stats)
  } catch (error) {
    console.error('GET /api/admin/stats:', error)
    return jsonError('Failed to fetch stats')
  }
})
