import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConversationModel } from "@/models/Conversation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  await connectDB();
  const conversation = await ConversationModel.findOne({ userId: params.id, platform: "line" }).lean();

  if (!conversation) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ conversation });
}
