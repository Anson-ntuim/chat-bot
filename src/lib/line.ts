import { Client, validateSignature } from "@line/bot-sdk";

export function getLineClient() {
  const channelAccessToken = process.env.LINE_CHANNEL_ACCESS_TOKEN;
  const channelSecret = process.env.LINE_CHANNEL_SECRET;

  if (!channelAccessToken || !channelSecret) {
    throw new Error("LINE credentials are missing");
  }

  return new Client({ channelAccessToken, channelSecret });
}

export function verifyLineSignature(body: string, signature: string | null) {
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  if (!channelSecret || !signature) return false;
  return validateSignature(body, channelSecret, signature);
}
