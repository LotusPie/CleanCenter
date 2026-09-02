import { LineBotClient, validateSignature } from "@line/bot-sdk";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`缺少環境變數: ${name}`);
  }
  return value;
}

export function getLineChannelSecret(): string {
  return requireEnv("LINE_CHANNEL_SECRET");
}

export function getLineClient(): LineBotClient {
  return LineBotClient.fromChannelAccessToken({
    channelAccessToken: requireEnv("LINE_CHANNEL_ACCESS_TOKEN"),
  });
}

export function isValidLineSignature(
  body: string,
  signature: string | null,
): boolean {
  if (!signature) return false;
  return validateSignature(body, getLineChannelSecret(), signature);
}

export async function replyText(
  replyToken: string,
  text: string,
): Promise<void> {
  const client = getLineClient();
  await client.replyMessage({
    replyToken,
    messages: [{ type: "text", text }],
  });
}
