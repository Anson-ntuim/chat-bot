import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConversationModel } from "@/models/Conversation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  await connectDB();
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");
  const q = searchParams.get("q");
  const limit = Number(searchParams.get("limit")) || 20;

  const filter: Record<string, unknown> = { platform: "line" };

  if (userId) {
    filter.userId = { $regex: userId, $options: "i" };
  }
  if (q) {
    filter["messages.content"] = { $regex: q, $options: "i" };
  }

  const conversations = await ConversationModel.find(filter)
    .sort({ lastMessageAt: -1 })
    .limit(Math.min(limit, 100))
    .lean();

  return NextResponse.json({ conversations });
}
