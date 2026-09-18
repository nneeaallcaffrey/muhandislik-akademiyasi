"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Markdown, { type Options } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import type { Locale } from "@/lib/curriculum";
import { TUTOR_LEVELS, type TutorLevel } from "@/lib/tutor/prompt";
import {
  MAX_MESSAGES,
  MAX_MESSAGE_CHARS,
  type TutorErrorCode,
  type TutorMessage,
  type TutorStreamEvent,
} from "@/lib/tutor/protocol";

type Props = {
  /** Ochiq dars — murabbiy shu darsning matniga tayanadi. */
  subject?: string;
  topic?: string;
};

/* Dars matnidagi formulalar bilan bir xil quvur:
   $...$ va $$...$$ → KaTeX, jadval va ro'yxatlar → GFM. */
const REMARK_PLUGINS: Options["remarkPlugins"] = [remarkGfm, remarkMath];
const REHYPE_PLUGINS: Options["rehypePlugins"] = [
  [rehypeKatex, { output: "html", strict: false }],
];

const SUGGESTION_KEYS = ["explain", "solve", "derive"] as const;

export default function TutorPanel({ subject, topic }: Props) {
  const t = useTranslations("tutor");
  const locale = useLocale() as Locale;

  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<TutorLevel | undefined>(undefined);
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<TutorErrorCode | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  /* Yangi matn kelganda pastga surish. */
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, streaming]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  /* Panel yopilganda yoki komponent olib tashlanganda oqimni uzamiz. */
  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || streaming) return;

      setError(null);
      setDraft("");

      /* Tarixning oxirgi qismini yuboramiz; birinchi xabar foydalanuvchidan
         bo'lishi shart, shuning uchun kesilgan boshdagi javobni tashlaymiz. */
      const history = [...messages, { role: "user" as const, content: question }]
        .slice(-MAX_MESSAGES)
        .reduce<TutorMessage[]>((acc, m) => {
          if (acc.length === 0 && m.role !== "user") return acc;
          acc.push(m);
          return acc;
        }, []);

      setMessages([
        ...messages,
        { role: "user", content: question },
        { role: "assistant", content: "" },
      ]);
      setStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      const appendDelta = (chunk: string) =>
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, content: last.content + chunk };
          return next;
        });

      try {
        const response = await fetch("/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            locale,
            level,
            subject,
            topic,
            messages: history,
          }),
          signal: controller.signal,
        });

        if (!response.ok || !response.body) {
          const payload = await response.json().catch(() => null);
          const code = (payload as { error?: TutorErrorCode } | null)?.error;
          setError(code ?? "upstream");
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";

          for (const line of lines) {
            if (!line.trim()) continue;
            let event: TutorStreamEvent;
            try {
              event = JSON.parse(line) as TutorStreamEvent;
            } catch {
              continue;
            }
            if (event.type === "delta") appendDelta(event.text);
            else if (event.type === "error") setError(event.code);
          }
        }
      } catch (cause) {
        // To'xtatish tugmasi ham shu yerga tushadi — u xato emas.
        if (!(cause instanceof DOMException && cause.name === "AbortError")) {
          setError("upstream");
        }
      } finally {
        abortRef.current = null;
        setStreaming(false);
        // Javob umuman kelmagan bo'lsa, bo'sh pufakchani qoldirmaymiz.
        setMessages((prev) => {
          const last = prev[prev.length - 1];
          if (last?.role === "assistant" && last.content === "") {
            return prev.slice(0, -1);
          }
          return prev;
        });
      }
    },
    [locale, level, messages, streaming, subject, topic]
  );

  const reset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    setDraft("");
  };

  if (!open) {
    return (
      <button
        type="button"
        className="tutor-launcher"
        onClick={() => setOpen(true)}
      >
        {t("open")}
      </button>
    );
  }

  return (
    <section
      className="tutor-panel"
      role="dialog"
      aria-label={t("title")}
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <header className="tutor-head">
        <div>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h2>{t("title")}</h2>
        </div>
        <div className="tutor-head-actions">
          {messages.length > 0 && (
            <button type="button" className="tutor-ghost" onClick={reset}>
              {t("reset")}
            </button>
          )}
          <button
            type="button"
            className="tutor-ghost"
            onClick={() => setOpen(false)}
            aria-label={t("close")}
          >
            ✕
          </button>
        </div>
      </header>

      <div className="tutor-levels">
        <span className="tutor-levels-label">{t("levelLabel")}</span>
        {TUTOR_LEVELS.map((item) => (
          <button
            key={item}
            type="button"
            className={`tutor-level${level === item ? " is-active" : ""}`}
            aria-pressed={level === item}
            onClick={() => setLevel(level === item ? undefined : item)}
          >
            {t(`level.${item}`)}
          </button>
        ))}
      </div>

      <div className="tutor-log" ref={logRef}>
        {messages.length === 0 ? (
          <div className="tutor-empty">
            <p>{t("intro")}</p>
            <div className="tutor-suggestions">
              {SUGGESTION_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  className="tutor-suggestion"
                  onClick={() => send(t(`suggestion.${key}`))}
                >
                  {t(`suggestion.${key}`)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, i) => (
            <div
              key={i}
              className={`tutor-msg is-${message.role}`}
              data-role={message.role}
            >
              {message.role === "assistant" ? (
                <div className="tutor-md">
                  <Markdown
                    remarkPlugins={REMARK_PLUGINS}
                    rehypePlugins={REHYPE_PLUGINS}
                  >
                    {message.content}
                  </Markdown>
                  {streaming && i === messages.length - 1 && (
                    <span className="tutor-caret" aria-hidden="true" />
                  )}
                </div>
              ) : (
                <p>{message.content}</p>
              )}
            </div>
          ))
        )}

        {error && (
          <p className="tutor-error" role="alert">
            {t(`error.${error}`)}
          </p>
        )}
      </div>

      <form
        className="tutor-composer"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <textarea
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(draft);
            }
          }}
          placeholder={t("placeholder")}
          maxLength={MAX_MESSAGE_CHARS}
          rows={2}
          disabled={streaming}
        />
        {streaming ? (
          <button
            type="button"
            className="tutor-send"
            onClick={() => abortRef.current?.abort()}
          >
            {t("stop")}
          </button>
        ) : (
          <button type="submit" className="tutor-send" disabled={!draft.trim()}>
            {t("send")}
          </button>
        )}
      </form>

      <p className="tutor-note">{t("disclaimer")}</p>
    </section>
  );
}
