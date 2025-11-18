# Campus Concierge | LINE AI Chatbot (HW6)

Next.js (App Router, TypeScript) chatbot that connects LINE Messaging API → Gemini → MongoDB with a simple admin dashboard for viewing/filtering conversations. Deployed easily to Vercel.

## Features
- LINE webhook endpoint (`/api/webhook`) with signature verification
- Gemini 1.5 (configurable) for context-aware replies; graceful fallback on errors/quota
- MongoDB Atlas via Mongoose for full conversation persistence
- Admin dashboard (home page) to browse/filter conversations with live polling
- Basic filters: by message content and user ID; shows message timelines

## Prerequisites
- Node.js 20+
- MongoDB Atlas URI
- LINE Messaging API channel (enable webhook)
- Gemini API key (Google Generative AI)

## Environment Variables
Create `.env.local` based on `.env.example`:

```
LINE_CHANNEL_SECRET=...
LINE_CHANNEL_ACCESS_TOKEN=...
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-1.5-flash
MONGODB_URI=...
MONGODB_DB=wp1141-line-bot
```

## Local Development
```
npm install
npm run dev
```
- Admin dashboard: http://localhost:3000
- Webhook: http://localhost:3000/api/webhook (use tunnel like ngrok/cloudflared for LINE callbacks)

## Deployment (Vercel)
1. Push to GitHub, import repo into Vercel
2. Set the same environment variables in Vercel Project Settings → Environment Variables
3. Deploy; copy the production URL (e.g., https://xxx.vercel.app)
4. In LINE Developers → Messaging API → Webhook URL: `https://xxx.vercel.app/api/webhook` and enable webhook

## LINE Bot Notes
- Only text messages are handled; other event types receive a friendly fallback
- Conversation key: `source.type:userId` to separate user contexts
- Context window keeps the last 10 turns for prompt construction

## Admin Dashboard
- Auto-refresh every 4 seconds (simulated real-time) using SWR
- Filters: full-text on messages (`q`), partial user ID match (`userId`)
- Conversation detail shows full message history with timestamps

## Project Structure
```
src/
  app/
    api/
      webhook/route.ts        # LINE webhook
      conversations/route.ts  # list/filter conversations
      conversations/[id]/route.ts # fetch single conversation
    page.tsx                  # admin dashboard
    layout.tsx
  components/AdminDashboard.tsx
  lib/db.ts                   # Mongo connection helper
  lib/gemini.ts               # Gemini client wrapper
  lib/line.ts                 # LINE client + signature helper
  models/Conversation.ts
```

## Testing the Bot Quickly
1. Start dev server & tunnel: `npm run dev` and `ngrok http 3000`
2. Set webhook URL in LINE console to `https://<ngrok>.ngrok.io/api/webhook`
3. Message the bot in LINE; responses should appear in both chat and dashboard

## Fallback & Error Handling
- Signature validation rejects invalid LINE requests (401)
- Gemini errors/quota → user-facing fallback message in Chinese
- Mongo connection failures bubble with meaningful errors in logs

## Licensing
Content adapted for NTU Web Programming HW6; code under MIT.
