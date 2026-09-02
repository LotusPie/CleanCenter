import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// 處理 POST 請求 (新增資料)
export async function POST(request: Request) {
  try {
    // 1. 解析前端傳來的 JSON 資料 (Parse Request Body)
    const body = await request.json();
    const { lineId, name, phone } = body;

    // 2. 簡單的資料驗證 (Validation)
    if (!lineId || !name || !phone) {
      return NextResponse.json(
        { error: '缺少必要欄位 (Missing required fields)' },
        { status: 400 } // 400 Bad Request
      );
    }

    // 3. 使用 Prisma 在資料庫中建立新使用者，並強制將角色設為 CLEANER
    const newCleaner = await prisma.user.create({
      data: {
        lineId: lineId,
        name: name,
        phone: phone,
        role: 'CLEANER', // 寫死角色為清潔員
      },
    });

    // 4. 回傳成功訊息與新增的資料 (Response)
    return NextResponse.json(
      { message: '清潔員新增成功！', data: newCleaner },
      { status: 201 } // 201 Created
    );

  } catch (error) {
    console.error('新增清潔員失敗:', error);
    return NextResponse.json(
      { error: '伺服器發生錯誤 (Internal Server Error)' },
      { status: 500 }
    );
  }
}