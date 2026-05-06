"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

type Errors = {
  nickname?: string;
  content?: string;
};

export default function PublishForm() {
  const router = useRouter();
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("");
    setErrors({});

    const form = event.currentTarget;
    const formData = new FormData(form);
    const nickname = String(formData.get("nickname") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    const nextErrors: Errors = {};

    if (!nickname) {
      nextErrors.nickname = "请先填写昵称";
    } else if (nickname.length > 16) {
      nextErrors.nickname = "昵称不能超过 16 个字";
    }

    if (!content) {
      nextErrors.content = "请先填写留言内容";
    } else if (content.length > 160) {
      nextErrors.content = "留言内容不能超过 160 个字";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("还有内容没有填写完整哦。");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, content })
      });

      const payload = (await response.json()) as { message?: string; errors?: Errors };

      if (!response.ok) {
        setErrors(payload.errors ?? {});
        setStatus(typeof payload.message === "string" ? payload.message : "发布失败，请稍后再试。");
        return;
      }

      form.reset();
      setStatus("发布成功，正在返回首页...");
      router.push("/");
      router.refresh();
    } catch {
      setStatus("网络开了小差，请稍后再试。");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="message-form" onSubmit={handleSubmit} noValidate>
      <label className="field" htmlFor="nickname">
        <span>昵称</span>
        <input id="nickname" name="nickname" type="text" maxLength={16} placeholder="例如：晴天同学" autoComplete="name" />
        <small className="error">{errors.nickname}</small>
      </label>

      <label className="field" htmlFor="content">
        <span>留言内容</span>
        <textarea id="content" name="content" rows={7} maxLength={160} placeholder="写下今天想分享的话吧" />
        <small className="error">{errors.content}</small>
      </label>

      <p className="form-message" role="status" aria-live="polite">
        {status}
      </p>

      <div className="form-actions">
        <Link className="secondary-button" href="/">
          返回首页
        </Link>
        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "发布中..." : "发布留言"}
        </button>
      </div>
    </form>
  );
}
