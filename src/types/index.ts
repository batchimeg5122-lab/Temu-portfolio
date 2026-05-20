// =====================================================
// PROJECT
// =====================================================
export interface Project {
  id: string
  title: string
  slug: string
  description: string
  longDescription?: string
  tags: string[]
  techStack: string[]
  imageUrl?: string
  images?: string[]
  liveUrl?: string
  githubUrl?: string
  featured: boolean
  status: ProjectStatus
  category: string
  createdAt: string
  updatedAt: string
  order?: number
}

export type ProjectStatus = 'draft' | 'published' | 'archived'

// =====================================================
// ABOUT
// =====================================================
export interface About {
  id: string
  name: string
  title: string
  bio: string
  shortBio: string
  avatarUrl?: string
  email: string
  location: string
  availability: string
  skills: Skill[]
  experience: Experience[]
  education: Education[]
  socials: Social[]
  resumeUrl?: string
  updatedAt: string
}

export interface Skill {
  id: string
  name: string
  category: string
  level: number // 1-5
  icon?: string
}

export interface Experience {
  id: string
  company: string
  role: string
  startDate: string
  endDate?: string
  current: boolean
  description: string
  technologies: string[]
}

export interface Education {
  id: string
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  description?: string
}

export interface Social {
  platform: string
  url: string
  icon: string
}

// =====================================================
// CONVERSATION / THREAD (Шинэ — chat хэлбэрийн систем)
// Хэрэглэгч мессеж бичих → admin хариу өгөх →
// хэрэглэгч thread-ээ дахин нээж харах боломжтой.
// =====================================================
export interface ConversationThread {
  id: string                     // thread id
  guestName: string              // зочин (хэрэглэгч) нэр
  guestEmail: string             // зочин имэйл
  subject: string                // эхний сэдэв
  accessToken: string            // зочны thread-ийг үзэх secret key
  lastMessage: string            // хамгийн сүүлийн мессежийн товч
  lastMessageAt: string          // ISO timestamp
  unreadByAdmin: number          // админ уншаагүй тоо
  unreadByGuest: number          // зочин уншаагүй тоо
  starred: boolean
  archived: boolean
  createdAt: string
}

export type MessageSender = 'guest' | 'admin'

export interface ChatMessage {
  id: string
  threadId: string
  sender: MessageSender
  body: string
  createdAt: string
  // server тал дээр хадгална: зочин уншсан эсэх — `readByGuest`,
  // админ уншсан эсэх — `readByAdmin`
  readByGuest?: boolean
  readByAdmin?: boolean
}

// Хуучин Message төрөл (back-compat хадгалаад, аажмаар ConversationThread руу шилжүүлнэ)
export interface Message {
  id: string
  name: string
  email: string
  subject: string
  message: string
  read: boolean
  starred: boolean
  createdAt: string
}

// =====================================================
// MEDIA
// =====================================================
export interface MediaFile {
  id: string
  publicId: string
  url: string
  secureUrl: string
  format: string
  width?: number
  height?: number
  bytes: number
  resourceType: string
  folder?: string
  tags?: string[]
  createdAt: string
}

// =====================================================
// AUTH
// =====================================================
export interface AdminUser {
  uid: string
  email: string
  displayName?: string
  photoURL?: string
}

// =====================================================
// API SHAPE
// =====================================================
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// =====================================================
// CONTACT FORM (анхны мессеж илгээх)
// =====================================================
export interface ContactFormData {
  name: string
  email: string
  subject: string
  message: string
}

// =====================================================
// DASHBOARD STATS
// =====================================================
export interface DashboardStats {
  totalProjects: number
  publishedProjects: number
  totalThreads: number
  unreadThreads: number
  totalMedia: number
  recentProjects: Array<Pick<Project, 'id' | 'title' | 'status' | 'updatedAt'>>
  recentThreads: Array<Pick<ConversationThread, 'id' | 'guestName' | 'subject' | 'lastMessageAt' | 'unreadByAdmin'>>
}
