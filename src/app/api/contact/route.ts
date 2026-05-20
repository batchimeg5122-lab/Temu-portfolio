export const dynamic = 'force-dynamic'

import { NextRequest } from 'next/server'
import { jsonOk, jsonError, badRequest } from '@/lib/api'
import { isValidEmail } from '@/lib/utils'
import { createThreadWithFirstMessage } from '@/lib/threads'

/**
 * POST /api/contact
 * Зочны эхний мессежийг хүлээж аваад conversation thread үүсгэнэ.
 * Хариунд threadId + accessToken буцаах — энэ хоёр client дээр
 * localStorage-д хадгалагдаж, дараа нь /conversations/[threadId]
 * хуудсаар хариу үзэх боломжтой болно.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const name: string = body.name?.toString() ?? ''
    const email: string = body.email?.toString() ?? ''
    const subject: string = body.subject?.toString() ?? ''
    const message: string = body.message?.toString() ?? ''

    if (!name.trim() || !email.trim() || !message.trim()) {
      return badRequest('Name, email and message are required')
    }
    if (!isValidEmail(email.trim())) return badRequest('Invalid email address')
    if (message.trim().length < 5) return badRequest('Message is too short')
    if (message.length > 5000) return badRequest('Message is too long (max 5000 chars)')

    const { thread } = await createThreadWithFirstMessage({
      guestName: name,
      guestEmail: email,
      subject: subject || 'New message',
      message,
    })

    // accessToken-ийг зочинд яг нэг удаа буцаана — client өөртөө хадгалах ёстой.
    return jsonOk(
      {
        threadId: thread.id,
        accessToken: thread.accessToken,
        subject: thread.subject,
      },
      "Message sent! You'll be able to see replies in your inbox.",
    )
  } catch (error) {
    console.error('POST /api/contact:', error)
    return jsonError('Failed to send message')
  }
}
