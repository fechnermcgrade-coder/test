import { hasDatabaseUrl, queryWithRetry } from "./db";

export type Message = {
  id: string;
  nickname: string;
  content: string;
  createdAt: string;
};

export type MessageInput = {
  nickname: string;
  content: string;
};

export type MessageValidationErrors = Partial<Record<keyof MessageInput, string>>;

type MessageRow = {
  id: string;
  nickname: string;
  content: string;
  created_at: Date | string;
};

const fallbackMessages: Message[] = [
  {
    id: "sample-1",
    nickname: "晴天同学",
    content: "今天把房间整理好了，连阳光都像被擦亮了一点。希望路过这里的人也有好心情。",
    createdAt: "2026-05-06T01:30:00.000Z"
  },
  {
    id: "sample-2",
    nickname: "南风",
    content: "刚学会做一个纯前端小页面，虽然简单，但完成的那一刻真的很开心。",
    createdAt: "2026-05-05T12:18:00.000Z"
  },
  {
    id: "sample-3",
    nickname: "糖果盒",
    content: "愿每一条留言都像一张小纸条，轻轻放下，也被温柔看见。",
    createdAt: "2026-05-04T08:42:00.000Z"
  }
];

export function getFallbackMessages(limit = 12) {
  return fallbackMessages.slice(0, limit);
}

function normalizeMessage(row: MessageRow): Message {
  const createdAt = row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString();

  return {
    id: row.id,
    nickname: row.nickname,
    content: row.content,
    createdAt
  };
}

export function validateMessageInput(input: MessageInput) {
  const nickname = input.nickname.trim();
  const content = input.content.trim();
  const errors: MessageValidationErrors = {};

  if (!nickname) {
    errors.nickname = "请先填写昵称";
  } else if (nickname.length > 16) {
    errors.nickname = "昵称不能超过 16 个字";
  }

  if (!content) {
    errors.content = "请先填写留言内容";
  } else if (content.length > 160) {
    errors.content = "留言内容不能超过 160 个字";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    value: { nickname, content }
  };
}

export async function listMessages(limit = 12) {
  if (!hasDatabaseUrl()) {
    return fallbackMessages.slice(0, limit);
  }

  const result = await queryWithRetry<MessageRow>(
    `select id, nickname, content, created_at
     from public.messages
     order by created_at desc
     limit $1`,
    [limit]
  );

  return result.rows.map(normalizeMessage);
}

export async function countMessages() {
  if (!hasDatabaseUrl()) {
    return fallbackMessages.length;
  }

  const result = await queryWithRetry<{ count: string }>("select count(*)::text as count from public.messages");

  return Number(result.rows[0]?.count ?? 0);
}

export async function listMessagesSafely(limit = 12) {
  try {
    const messages = await listMessages(limit);

    return {
      messages,
      total: messages.length,
      isFallback: false
    };
  } catch {
    const messages = getFallbackMessages(limit);

    return {
      messages,
      total: messages.length,
      isFallback: true
    };
  }
}

export async function createMessage(input: MessageInput) {
  const validation = validateMessageInput(input);

  if (!validation.isValid) {
    return { ok: false as const, errors: validation.errors };
  }

  if (!hasDatabaseUrl()) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const result = await queryWithRetry<MessageRow>(
    `insert into public.messages (nickname, content)
     values ($1, $2)
     returning id, nickname, content, created_at`,
    [validation.value.nickname, validation.value.content]
  );

  return { ok: true as const, message: normalizeMessage(result.rows[0]) };
}
