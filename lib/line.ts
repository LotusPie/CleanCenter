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

/** Public site URL for LINE → web redirects (no trailing slash). */
export function getAppUrl(): string | null {
  const raw = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (!raw) return null;
  return raw.replace(/\/+$/, "");
}

export function websiteLinkMessage(): string {
  const appUrl = getAppUrl();
  if (!appUrl) {
    return "網站連結尚未設定，請稍後再試或聯絡管理員。";
  }
  return `服務介紹網頁：\n${appUrl}`;
}
