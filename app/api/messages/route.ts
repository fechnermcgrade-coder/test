import { NextResponse } from "next/server";
import { createMessage, listMessagesSafely } from "@/lib/messages";

export const runtime = "nodejs";

export async function GET() {
  const result = await listMessagesSafely(12);

  return NextResponse.json(result);
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "请求内容不是有效的 JSON。" }, { status: 400 });
  }

  try {
    const input = body as { nickname?: unknown; content?: unknown };
    const result = await createMessage({
      nickname: typeof input.nickname === "string" ? input.nickname : "",
      content: typeof input.content === "string" ? input.content : ""
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          message: "还有内容没有填写完整哦。",
          errors: result.errors
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ message: result.message }, { status: 201 });
  } catch (error) {
    console.error("Failed to create message", error);

    const detail = error instanceof Error ? error.message : "Unknown database error.";
    const isMissingDatabaseUrl = detail.includes("DATABASE_URL");

    return NextResponse.json(
      {
        message: isMissingDatabaseUrl
          ? "后端数据库连接还没有配置，请先设置 DATABASE_URL。"
          : "暂时无法发布留言，请稍后再试。",
        detail
      },
      { status: isMissingDatabaseUrl ? 503 : 500 }
    );
  }
}
