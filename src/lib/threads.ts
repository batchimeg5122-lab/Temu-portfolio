import admin from './firebase-admin'
import { adminDb } from './firebase-admin'
import { generateId, generateAccessToken, truncate } from './utils'
import type { ConversationThread, ChatMessage, MessageSender } from '@/types'

/**
 * Firestore схем:
 *   conversations / {threadId}                  (ConversationThread doc)
 *     messages    / {messageId}                 (ChatMessage subcollection)
 *
 * Эхэнд: зочин эхний мессеж илгээхэд thread + first message үүснэ.
 * Дараа: тухайн thread дотор guest эсвэл admin шинэ message нэмж болно.
 */

const THREADS = 'conversations'
const MESSAGES_SUB = 'messages'

// =====================================================
// CREATE THREAD + FIRST MESSAGE
// =====================================================
export interface CreateThreadInput {
  guestName: string
  guestEmail: string
  subject: string
  message: string
}

export async function createThreadWithFirstMessage(input: CreateThreadInput) {
  const now = new Date().toISOString()
  const threadId = generateId('th')
  const messageId = generateId('msg')
  const accessToken = generateAccessToken()

  const threadDoc: ConversationThread = {
    id: threadId,
    guestName: input.guestName.trim(),
    guestEmail: input.guestEmail.trim().toLowerCase(),
    subject: input.subject.trim() || 'No subject',
    accessToken,
    lastMessage: truncate(input.message, 140),
    lastMessageAt: now,
    unreadByAdmin: 1,
    unreadByGuest: 0,
    starred: false,
    archived: false,
    createdAt: now,
  }

  const firstMessage: ChatMessage = {
    id: messageId,
    threadId,
    sender: 'guest',
    body: input.message.trim(),
    createdAt: now,
    readByGuest: true,
    readByAdmin: false,
  }

  const batch = adminDb.batch()
  batch.set(adminDb.collection(THREADS).doc(threadId), threadDoc)
  batch.set(
    adminDb.collection(THREADS).doc(threadId).collection(MESSAGES_SUB).doc(messageId),
    firstMessage,
  )
  await batch.commit()

  return { thread: threadDoc, message: firstMessage }
}

// =====================================================
// APPEND MESSAGE TO EXISTING THREAD
// =====================================================
export async function appendMessage(
  threadId: string,
  sender: MessageSender,
  body: string,
): Promise<ChatMessage> {
  const now = new Date().toISOString()
  const messageId = generateId('msg')
  const trimmed = body.trim()

  if (!trimmed) throw new Error('Message body required')

  const msg: ChatMessage = {
    id: messageId,
    threadId,
    sender,
    body: trimmed,
    createdAt: now,
    // Илгээгч өөрөө автоматаар уншсан гэж тооцно.
    readByGuest: sender === 'guest',
    readByAdmin: sender === 'admin',
  }

  const threadRef = adminDb.collection(THREADS).doc(threadId)
  const msgRef = threadRef.collection(MESSAGES_SUB).doc(messageId)

  // Хэрэв нөгөө тал уншаагүй бол түүний unread counter-ийг 1-ээр нэмнэ.
  const increment = admin.firestore.FieldValue.increment(1)
  const incField =
    sender === 'guest' ? { unreadByAdmin: increment } : { unreadByGuest: increment }

  const batch = adminDb.batch()
  batch.set(msgRef, msg)
  batch.update(threadRef, {
    lastMessage: truncate(trimmed, 140),
    lastMessageAt: now,
    ...incField,
  })
  await batch.commit()

  return msg
}

// =====================================================
// LIST THREADS (admin талд бүгдийг буцаана)
// =====================================================
export async function listAllThreads(): Promise<ConversationThread[]> {
  const snap = await adminDb.collection(THREADS).orderBy('lastMessageAt', 'desc').get()
  return snap.docs.map((d) => d.data() as ConversationThread)
}

// =====================================================
// GET THREAD (single) — sanitized гэдгийг сонгоно
// =====================================================
export async function getThread(threadId: string): Promise<ConversationThread | null> {
  const doc = await adminDb.collection(THREADS).doc(threadId).get()
  if (!doc.exists) return null
  return doc.data() as ConversationThread
}

// =====================================================
// GET MESSAGES OF THREAD
// =====================================================
export async function getMessages(threadId: string): Promise<ChatMessage[]> {
  const snap = await adminDb
    .collection(THREADS)
    .doc(threadId)
    .collection(MESSAGES_SUB)
    .orderBy('createdAt', 'asc')
    .get()
  return snap.docs.map((d) => d.data() as ChatMessage)
}

// =====================================================
// MARK READ (хэрэглэгч/админ thread нээх үед дуудна)
// =====================================================
export async function markThreadRead(threadId: string, by: MessageSender) {
  const field = by === 'guest' ? 'unreadByGuest' : 'unreadByAdmin'
  await adminDb.collection(THREADS).doc(threadId).update({ [field]: 0 })
}

// =====================================================
// PATCH THREAD (star / archive)
// =====================================================
export async function updateThread(threadId: string, updates: Partial<ConversationThread>) {
  const allowed: (keyof ConversationThread)[] = ['starred', 'archived']
  const safe: Record<string, unknown> = {}
  for (const k of allowed) {
    if (updates[k] !== undefined) safe[k] = updates[k]
  }
  if (Object.keys(safe).length === 0) return
  await adminDb.collection(THREADS).doc(threadId).update(safe)
}

// =====================================================
// DELETE THREAD (cascade messages)
// =====================================================
export async function deleteThread(threadId: string) {
  const threadRef = adminDb.collection(THREADS).doc(threadId)
  const msgs = await threadRef.collection(MESSAGES_SUB).get()
  const batch = adminDb.batch()
  msgs.docs.forEach((d) => batch.delete(d.ref))
  batch.delete(threadRef)
  await batch.commit()
}

// =====================================================
// SANITIZE FOR GUEST RESPONSE (accessToken-г хариунд бүү буцаа)
// =====================================================
export function sanitizeForGuest(thread: ConversationThread): Omit<ConversationThread, 'accessToken'> {
  const { accessToken: _omit, ...rest } = thread
  void _omit
  return rest
}
