import { Schema, model, models } from "mongoose";

export type ChatRole = "user" | "assistant" | "system";

export interface ChatMessage {
  role: ChatRole;
  content: string;
  timestamp: Date;
}

export interface Conversation {
  _id: string;
  userId: string;
  platform: string;
  messages: ChatMessage[];
  lastMessageAt: Date;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<ChatMessage>(
  {
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ConversationSchema = new Schema<Conversation>(
  {
    userId: { type: String, required: true, index: true },
    platform: { type: String, required: true, default: "line", index: true },
    messages: { type: [MessageSchema], default: [] },
    lastMessageAt: { type: Date, default: Date.now, index: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const ConversationModel =
  models.Conversation || model<Conversation>("Conversation", ConversationSchema);
