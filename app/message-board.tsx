"use client";

import { useEffect, useState } from "react";
import type { Message } from "@/lib/messages";

type MessagesResponse = {
  messages: Message[];
  total: number;
  isFallback?: boolean;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  })
    .format(new Date(value))
    .replace(/\//g, "-");
}

export default function MessageBoard() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("正在加载留言...");

  useEffect(() => {
    let isMounted = true;

    async function loadMessages() {
      try {
        const response = await fetch("/api/messages", { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to load messages.");
        }

        const payload = (await response.json()) as MessagesResponse;

        if (!isMounted) {
          return;
        }

        setMessages(payload.messages);
        setTotal(payload.total);
        setStatus(payload.isFallback ? "数据库暂时连接较慢，先显示示例留言。" : "");
      } catch {
        if (!isMounted) {
          return;
        }

        setStatus("留言暂时加载失败，请稍后刷新。");
      }
    }

    loadMessages();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="messages" aria-labelledby="message-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Latest Notes</p>
          <h2 id="message-title">最新留言</h2>
        </div>
        <span className="message-count">{total > 0 ? `${total} 条留言` : status}</span>
      </div>

      {messages.length > 0 ? (
        <div className="message-grid">
          {messages.map((message, index) => (
            <article className="message-card" key={message.id}>
              <div className="message-meta">
                <span className={`avatar ${index % 3 === 1 ? "avatar-mint" : ""} ${index % 3 === 2 ? "avatar-lilac" : ""}`}>
                  {message.nickname.slice(0, 1)}
                </span>
                <div>
                  <h3>{message.nickname}</h3>
                  <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
                </div>
              </div>
              <p>{message.content}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="message-empty">{status}</div>
      )}
    </section>
  );
}
