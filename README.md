# Developer Portfolio · v2.0

A full-stack developer portfolio with a built-in **conversation system** — visitors can message you and you can reply back in a real chat thread, all through the admin panel.

![Tech](https://img.shields.io/badge/Next.js-14-black) ![TS](https://img.shields.io/badge/TypeScript-5-blue) ![Firebase](https://img.shields.io/badge/Firebase-10-orange) ![Tailwind](https://img.shields.io/badge/Tailwind-3-cyan)

---

## What's new in v2

This is a full refactor with a brand-new design system and a **two-way conversation feature**:

- **Editorial Modern design** — clean light theme, indigo accent, Inter + Fraunces typography. Replaces the previous dark/neon look.
- **Conversation threads** — the contact form now creates a private thread. Admin can reply directly from the dashboard, and the visitor sees the response in a chat-like view from their browser.
- **No email infrastructure required** — replies happen in-app, with `accessToken` stored in the visitor's `localStorage`.
- **Cleaner code architecture** — every API route uses a `withAdmin` higher-order wrapper, all server logic is moved out of route handlers into `lib/`, types are richer, components are composable.
- **Bug fixes** — the previous `/admin/projects/new/page.tsx` had an infinite redirect; the dynamic `[id]` route now correctly handles both `new` and edit modes.

---

## Conversation flow

```
Visitor opens "/" → fills out ContactForm
       │
       ▼
  POST /api/contact
       │
       ▼
  Thread + first message created in Firestore
       │
       ├── threadId + accessToken returned to visitor
       │       │
       │       ▼
       │   Saved to localStorage (useThreadStorage hook)
       │       │
       │       ▼
       │   Visitor sees inbox link in nav, opens
       │   /conversations/[threadId]?token=...
       │       │
       │       ▼
       │   ThreadView (as="guest") loads messages
       │   and lets them reply
       │
       └── Appears in admin /admin/messages
               │
               ▼
           Admin clicks → /admin/messages/[threadId]
               │
               ▼
           ThreadView (as="admin") with full controls
           (star, archive, delete, reply)
```

---

## Tech stack

| Layer       | Tools                                          |
| ----------- | ---------------------------------------------- |
| Framework   | Next.js 14 (App Router) · TypeScript           |
| Styling     | Tailwind CSS 3 with custom design tokens       |
| Auth        | Firebase Authentication (email/password)        |
| Database    | Cloud Firestore                                |
| Media       | Cloudinary                                     |
| UI / motion | Framer Motion, lucide-react                    |
| Forms       | react-dropzone, react-hot-toast                |

---

## Project structure

```
src/
├── app/
│   ├── layout.tsx                          # Root layout + Toaster
│   ├── page.tsx                            # Public homepage
│   ├── projects/page.tsx                   # All projects (public)
│   ├── conversations/[threadId]/page.tsx   # Guest chat view  ⭐ NEW
│   ├── admin/
│   │   ├── layout.tsx                      # Admin chrome (sidebar)
│   │   ├── login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── projects/
│   │   │   ├── page.tsx                    # List
│   │   │   └── [id]/page.tsx               # Create or edit (handles "new")
│   │   ├── about/page.tsx
│   │   ├── media/page.tsx
│   │   └── messages/
│   │       ├── page.tsx                    # Threads list
│   │       └── [threadId]/page.tsx         # Thread detail with chat  ⭐ NEW
│   └── api/
│       ├── projects/[id]/route.ts
│       ├── about/route.ts
│       ├── contact/route.ts                # Visitor → start thread
│       ├── conversations/                  # ⭐ NEW
│       │   ├── route.ts                    # List (admin)
│       │   └── [threadId]/route.ts         # GET/POST/PATCH/DELETE
│       ├── upload/{,[publicId],check}/route.ts
│       └── admin/stats/route.ts
├── components/
│   ├── ui/        Avatar, Skeleton, Spinner, EmptyState
│   ├── layout/    SiteNav, SiteFooter
│   ├── portfolio/ ContactForm, ProjectCard
│   └── messages/  ThreadView                  ⭐ NEW (shared chat UI)
├── hooks/
│   ├── useAuth.ts
│   ├── useApi.ts             apiFetch, useApi, useDebounce
│   └── useThreadStorage.ts   ⭐ NEW: persists guest thread tokens
├── lib/
│   ├── api.ts                jsonOk/jsonError + withAdmin wrapper
│   ├── firebase.ts           Client SDK
│   ├── firebase-admin.ts     Admin SDK
│   ├── cloudinary.ts
│   ├── threads.ts            ⭐ NEW: server-side thread CRUD
│   └── utils.ts
├── styles/globals.css        Design tokens + component classes
└── types/index.ts            Project, About, ConversationThread, ChatMessage…
```

---

## Setup

### 1. Install

```bash
npm install
cp .env.example .env.local   # then fill in
```

### 2. Firebase

1. Create a Firebase project.
2. Enable **Authentication → Email/Password** and create one user (your admin).
3. Enable **Firestore** in production mode.
4. Deploy the included `firestore.rules` and `firestore.indexes.json`:
   ```bash
   firebase deploy --only firestore
   ```
5. Generate a **service account** key (Project settings → Service accounts).

### 3. Cloudinary

Get your **Cloud Name**, **API Key**, **API Secret** from the dashboard. Make sure the API key has Upload + Write permissions.

### 4. Environment

Fill `.env.local`:

```env
# Firebase client
NEXT_PUBLIC_FIREBASE_API_KEY=…
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=…
NEXT_PUBLIC_FIREBASE_PROJECT_ID=…
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=…
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=…
NEXT_PUBLIC_FIREBASE_APP_ID=…

# Firebase admin
FIREBASE_ADMIN_PROJECT_ID=…
FIREBASE_ADMIN_CLIENT_EMAIL=…
FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n…\n-----END PRIVATE KEY-----\n"

# Cloudinary
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=…
CLOUDINARY_API_KEY=…
CLOUDINARY_API_SECRET=…

# Only this email can sign into /admin
ADMIN_EMAIL=you@example.com
```

### 5. Run

```bash
npm run dev
```

- Site: <http://localhost:3000>
- Admin: <http://localhost:3000/admin/login>

---

## Conversation API reference

### `POST /api/contact`

Public. Creates a new thread + first message.

```json
{ "name": "...", "email": "...", "subject": "...", "message": "..." }
```

Returns `{ threadId, accessToken, subject }`. Store these client-side — the `accessToken` is the **only** way for a guest to read or reply later.

### `GET /api/conversations` (admin)

Returns all threads, newest first.

### `GET /api/conversations/[threadId]`

Returns `{ thread, messages }`. Auth via either:
- Admin Bearer token, **or**
- `?token=<accessToken>` query string, or `x-thread-token` header (guest).

Opening also marks the conversation as read for the viewer.

### `POST /api/conversations/[threadId]`

Append a message. Works for both admin (replies) and guest (follow-up).

```json
{ "body": "Thanks for getting back to me!" }
```

### `PATCH /api/conversations/[threadId]` (admin)

Update `starred` or `archived`.

### `DELETE /api/conversations/[threadId]` (admin)

Permanently removes the thread and all messages.

---

## Customising the design

Design tokens live in two places:

- **`tailwind.config.ts`** — colors, fonts, shadows, animations
- **`src/styles/globals.css`** — component classes (`.btn-primary`, `.card`, `.input`, `.msg-bubble-*`, etc.) and CSS variables

The accent color is `--brand: #4F46E5` (Indigo 600). Change it in both places to rebrand.

---

## Deployment

Push to GitHub, import on Vercel, add all env vars from `.env.local`. For `FIREBASE_ADMIN_PRIVATE_KEY`, paste the full key with real newlines (not `\n`).

```bash
npm run build
```

---

## License

MIT.
