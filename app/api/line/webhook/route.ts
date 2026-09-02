import { NextResponse } from "next/server";
import type { webhook } from "@line/bot-sdk";
import { isValidLineSignature, replyText, websiteLinkMessage } from "@/lib/line";
import {
  clearRegistrationSession,
  getRegistrationSession,
  startRegistration,
  updateRegistrationSession,
} from "@/lib/registration-session";
import {
  findUserByLineId,
  isValidPhone,
  normalizePhone,
  registerUser,
  roleLabel,
} from "@/lib/users";

export const runtime = "nodejs";

type LineEvent = webhook.Event;

const HELP_TEXT = [
  "清潔服務小幫手",
  "",
  "「網站」— 開啟服務介紹網頁",
  "「註冊客戶」— 綁定為客戶",
  "「註冊清潔員」— 綁定為清潔員",
  "「我的資料」— 查看綁定狀態",
  "「取消」— 取消進行中的註冊",
  "「幫助」— 查看指令",
].join("\n");

function getUserId(event: LineEvent): string | undefined {
  if (event.source?.type === "user") {
    return event.source.userId;
  }
  return undefined;
}

async function handleFollow(event: Extract<LineEvent, { type: "follow" }>) {
  if (!event.replyToken) return;

  await replyText(
    event.replyToken,
    [
      "歡迎加入澄室清潔！",
      "",
      "先看服務介紹：",
      websiteLinkMessage(),
      "",
      "接著請完成綁定：",
      "傳送「註冊客戶」或「註冊清潔員」",
      "",
      "傳送「幫助」可查看全部指令。",
    ].join("\n"),
  );
}

async function replyProfile(replyToken: string, lineId: string) {
  const user = await findUserByLineId(lineId);
  if (!user) {
    await replyText(
      replyToken,
      "你還沒綁定帳號。\n請傳送「註冊客戶」或「註冊清潔員」。",
    );
    return;
  }

  await replyText(
    replyToken,
    [
      "你的綁定資料：",
      `角色：${roleLabel(user.role)}`,
      `姓名：${user.name}`,
      `電話：${user.phone}`,
      `LINE ID：${user.lineId}`,
    ].join("\n"),
  );
}

async function handleRegistrationStep(
  replyToken: string,
  lineId: string,
  text: string,
) {
  const session = getRegistrationSession(lineId);
  if (!session) return false;

  if (session.step === "awaiting_name") {
    if (text.length < 2) {
      await replyText(replyToken, "姓名至少 2 個字，請再輸入一次。");
      return true;
    }

    updateRegistrationSession(lineId, {
      step: "awaiting_phone",
      name: text,
    });
    await replyText(
      replyToken,
      `收到，${text}。\n請輸入手機號碼（例如 0912345678）：`,
    );
    return true;
  }

  if (session.step === "awaiting_phone") {
    const phone = normalizePhone(text);
    if (!isValidPhone(phone)) {
      await replyText(
        replyToken,
        "手機格式不正確，請輸入 09 開頭共 10 碼數字（例如 0912345678）。",
      );
      return true;
    }

    const name = session.name?.trim();
    if (!name) {
      clearRegistrationSession(lineId);
      await replyText(
        replyToken,
        "註冊已逾時，請重新傳送「註冊客戶」或「註冊清潔員」。",
      );
      return true;
    }

    const { user, created } = await registerUser({
      lineId,
      name,
      phone,
      role: session.role,
    });
    clearRegistrationSession(lineId);

    await replyText(
      replyToken,
      [
        created ? "註冊成功！" : "資料已更新！",
        `角色：${roleLabel(user.role)}`,
        `姓名：${user.name}`,
        `電話：${user.phone}`,
        "",
        "可開啟網頁了解服務：",
        websiteLinkMessage(),
        "",
        "之後可用「我的資料」查看綁定狀態。",
      ].join("\n"),
    );
    return true;
  }

  return false;
}

async function handleMessage(event: Extract<LineEvent, { type: "message" }>) {
  if (!event.replyToken) return;
  if (event.message.type !== "text") {
    await replyText(event.replyToken, "目前只支援文字訊息，請傳送「幫助」。");
    return;
  }

  const text = event.message.text.trim();
  const lineId = getUserId(event);

  if (!lineId) {
    await replyText(event.replyToken, "無法辨識你的 LINE 帳號，請稍後再試。");
    return;
  }

  if (text === "取消") {
    clearRegistrationSession(lineId);
    await replyText(event.replyToken, "已取消註冊流程。");
    return;
  }

  if (await handleRegistrationStep(event.replyToken, lineId, text)) {
    return;
  }

  if (text === "幫助" || text.toLowerCase() === "help") {
    await replyText(
      event.replyToken,
      [HELP_TEXT, "", websiteLinkMessage()].join("\n"),
    );
    return;
  }

  if (text === "網站" || text === "網頁") {
    await replyText(event.replyToken, websiteLinkMessage());
    return;
  }

  if (text === "我的資料" || text === "我的編號") {
    await replyProfile(event.replyToken, lineId);
    return;
  }

  if (text === "註冊客戶") {
    startRegistration(lineId, "CLIENT");
    await replyText(
      event.replyToken,
      "開始註冊為「客戶」。\n請輸入你的姓名：\n（可隨時傳「取消」中止）",
    );
    return;
  }

  if (text === "註冊清潔員") {
    startRegistration(lineId, "CLEANER");
    await replyText(
      event.replyToken,
      "開始註冊為「清潔員」。\n請輸入你的姓名：\n（可隨時傳「取消」中止）",
    );
    return;
  }

  await replyText(
    event.replyToken,
    `已收到：「${text}」\n\n傳送「幫助」可查看可用指令。`,
  );
}

async function handleEvent(event: LineEvent) {
  try {
    switch (event.type) {
      case "follow":
        await handleFollow(event);
        break;
      case "message":
        await handleMessage(event);
        break;
      default:
        break;
    }
  } catch (error) {
    console.error("LINE 事件處理失敗:", event.type, error);
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("x-line-signature");

  try {
    if (!isValidLineSignature(body, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  } catch (error) {
    console.error("LINE 簽名驗證設定錯誤:", error);
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  const payload = JSON.parse(body) as webhook.CallbackRequest;
  const events = payload.events ?? [];

  await Promise.all(events.map((event) => handleEvent(event)));

  return NextResponse.json({ ok: true });
}
