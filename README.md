# Backend — JWT Auth, RBAC, AI Chatbot + RAG, Image Moderation, Analytics

Node.js + Express + MongoDB backend covering: JWT auth, role-based access control
(user/admin), REST APIs, admin dashboard, AI chatbot with RAG, image upload +
moderation, progress tracking, analytics, Socket.IO, system logs, and AI usage logs.

## Setup

```bash
npm install
cp .env.example .env   # then fill in real values (Mongo URI, JWT secrets, OpenAI key)
npm run dev             # nodemon, requires a running MongoDB instance
# or
npm start
```

Requires a running MongoDB instance (local or Atlas) at `MONGO_URI`, and an
`OPENAI_API_KEY` for chatbot / RAG / moderation features to actually call the AI.
Without a key, those specific endpoints will return a clear error — everything
else (auth, users, progress, analytics, logs) works standalone.

## Folder structure

```
src/
  config/       env, db connection, multer (uploads), socket.io instance holder
  models/       Mongoose schemas (User, Chat, Message, Document, Embedding,
                Image, Progress, AnalyticsEvent, SystemLog, AiUsageLog)
  middlewares/  authenticate (JWT), authorize (RBAC), error handler, validation
  utils/        ApiError, ApiResponse, asyncHandler, jwt helpers, winston logger
  ai/           aiClient.js — unified OpenAI wrapper with built-in usage logging
  modules/      one folder per feature: auth, users, admin, chatbot, rag,
                images, progress, analytics, logs — each with its own
                controller / service / routes (and validation where relevant)
  sockets/      Socket.IO init + JWT handshake auth + chat event handlers
  routes/       mounts every module's router under /api/v1
  app.js        Express app wiring (helmet, cors, rate limiting, routes)
  server.js     boots Mongo connection, HTTP server, and Socket.IO
```

## Auth flow

- `POST /api/v1/auth/register`, `/login` return an `accessToken` (short-lived,
  15m default) and `refreshToken` (7d default, stored hashed-in-place on the user doc).
- `POST /api/v1/auth/refresh` exchanges a valid refresh token for a new pair.
- Protected routes expect `Authorization: Bearer <accessToken>`.
- `authorize('admin')` middleware gates admin-only routes (user management,
  dashboard, document ingestion, logs, image moderation queue).

## Key endpoints

| Area       | Route                                         | Access        |
|------------|------------------------------------------------|---------------|
| Auth       | `POST /api/v1/auth/register` \| `/login` \| `/refresh` | Public |
| Auth       | `GET /api/v1/auth/me`                           | Authenticated |
| Users      | `GET /api/v1/users`, `PATCH /:id/role`          | Admin |
| Admin      | `GET /api/v1/admin/dashboard/overview`          | Admin |
| Chatbot    | `POST /api/v1/chatbot/chats/:chatId/messages`   | Authenticated |
| RAG        | `POST /api/v1/rag/documents` (ingest)           | Admin |
| RAG        | `POST /api/v1/rag/query`                        | Authenticated |
| Images     | `POST /api/v1/images` (multipart `image` field) | Authenticated |
| Images     | `GET /api/v1/images?status=rejected`            | Admin |
| Progress   | `POST /api/v1/progress`, `GET /summary`         | Authenticated |
| Analytics  | `POST /api/v1/analytics/track`, `GET /dau`      | Auth / Admin |
| Logs       | `GET /api/v1/logs/system`, `/ai-usage`          | Admin |

## Socket.IO

Client connects with a JWT in the handshake:

```js
io('http://localhost:5000', { auth: { token: accessToken } });
socket.emit('chat:send', { chatId, content: 'hello' }, (ack) => console.log(ack));
socket.on('chat:message', (msg) => console.log(msg));
```

## Notes on the AI/RAG implementation

- **RAG retrieval** (`src/modules/rag/retrieval.service.js`) does a linear
  cosine-similarity scan over all stored embeddings. That's fine for a
  prototype or small document set. For production scale, swap it for a real
  vector index — MongoDB Atlas Vector Search, Pinecone, Qdrant, etc. — the
  function signature (`retrieveContext({ query, userId })`) can stay the same.
- **Image moderation** (`src/modules/images/moderation.service.js`) currently
  moderates the image's *caption* via OpenAI's text moderation endpoint,
  since that endpoint doesn't accept images. Swap in a vision-capable
  moderation API (OpenAI vision, AWS Rekognition, Google Cloud Vision
  SafeSearch) to moderate actual pixel content.
- **AI usage logging** is centralized in `src/ai/aiClient.js` — every chat
  completion, embedding, and moderation call writes an `AiUsageLog` row with
  token counts and latency, regardless of which module triggered it.
- File uploads are stored on local disk (`uploads/`) for simplicity — swap
  `config/multer.js` and `image.service.js` for S3/Cloudinary storage in production.

## Next steps to make this production-ready

- Add integration tests (Jest + supertest + mongodb-memory-server)
- Rate-limit auth endpoints specifically (brute-force protection)
- Move refresh tokens to httpOnly cookies instead of response body
- Add request-level input sanitization beyond express-validator
- Background job queue (BullMQ) for embedding generation and moderation on large uploads
