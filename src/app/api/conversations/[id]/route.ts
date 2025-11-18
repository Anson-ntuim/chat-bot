import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { ConversationModel } from "@/models/Conversation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connectDB();
  const { id } = await context.params;
  const conversation = await ConversationModel.findOne({ userId: id, platform: "line" }).lean();

  if (!conversation) {
    return NextResponse.json({ message: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ conversation });
}
