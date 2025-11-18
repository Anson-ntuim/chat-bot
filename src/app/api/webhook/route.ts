import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { generateReply } from "@/lib/gemini";
import { getLineClient, verifyLineSignature } from "@/lib/line";
import { ConversationModel, type ChatMessage } from "@/models/Conversation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const lineEventSchema = z.object({
  type: z.string(),
  replyToken: z.string().optional(),
  timestamp: z.number().optional(),
  source: z.object({
    type: z.string(),
    userId: z.string().optional(),
    groupId: z.string().optional(),
    roomId: z.string().optional(),
  }),
  message: z
    .object({
      id: z.string().optional(),
      type: z.string(),
      text: z.string().optional(),
    })
    .optional(),
});

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-line-signature");

  if (!verifyLineSignature(rawBody, signature)) {
    return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
  }

  const parsed = z
    .object({ events: z.array(lineEventSchema) })
    .safeParse(JSON.parse(rawBody));

  if (!parsed.success) {
    return NextResponse.json({ message: "Bad request" }, { status: 400 });
  }

  await connectDB();
  const client = getLineClient();

  for (const event of parsed.data.events) {
    if (event.type !== "message" || event.message?.type !== "text") {
      if (event.replyToken) {
        await safeReply(client, event.replyToken, "目前僅支援文字訊息，歡迎直接輸入問題！");
      }
      continue;
    }

    const userId = event.source.userId;
    if (!userId || !event.replyToken) continue;

    try {
      const conversationId = `${event.source.type}:${userId}`;
      const existing = await ConversationModel.findOne({
        userId: conversationId,
        platform: "line",
      });

      const history: ChatMessage[] = existing?.messages || [];
      const userMessage: ChatMessage = {
        role: "user",
        content: event.message.text || "",
        timestamp: new Date(),
      };

      const replyText = await generateReply(userMessage.content, history);

      const assistantMessage: ChatMessage = {
        role: "assistant",
        content: replyText,
        timestamp: new Date(),
      };

      await ConversationModel.findOneAndUpdate(
        { userId: conversationId, platform: "line" },
        {
          userId: conversationId,
          platform: "line",
          lastMessageAt: new Date(),
          $push: { messages: { $each: [userMessage, assistantMessage] } },
        },
        { upsert: true, new: true }
      );

      await safeReply(client, event.replyToken, replyText);
    } catch (err) {
      console.error("handle event error", err);
      await safeReply(
        client,
        event.replyToken,
        "抱歉，系統暫時忙碌或 LLM 配額不足，請稍後再試。"
      );
    }
  }

  return NextResponse.json({ message: "ok" });
}

async function safeReply(client: ReturnType<typeof getLineClient>, replyToken: string, text: string) {
  try {
    await client.replyMessage(replyToken, {
      type: "text",
      text,
    });
  } catch (err) {
    console.error("line reply error", err);
  }
}
