"use client";

import { useRef, useState } from "react";

const quickReplies = ["Tanya harga", "Cek tanggal tersedia", "Minta rincian paket"] as const;

export function ChatComposer({
  participantName,
  isSending,
  error,
  onSend,
}: {
  participantName: string;
  isSending: boolean;
  error: string | null;
  onSend: (body: string) => Promise<boolean>;
}) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  async function submitMessage() {
    const body = draft.trim();

    if (!body || isSending) {
      return;
    }

    const isSent = await onSend(body);

    if (isSent) {
      setDraft("");
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitMessage();
    }
  }

  function applyQuickReply(reply: string) {
    setDraft(reply);
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-line bg-surface px-4 pt-3 pb-4">
      <fieldset className="mb-2.5">
        <legend className="sr-only">Saran pesan cepat</legend>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {quickReplies.map((reply) => (
            <button
              key={reply}
              type="button"
              onClick={() => applyQuickReply(reply)}
              className="min-h-9 shrink-0 rounded-pill border border-line-strong bg-field px-3.5 text-sm font-medium text-ink-muted hover:border-accent hover:text-ink"
            >
              {reply}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex items-center gap-2">
        <label className="min-w-0 flex-1">
          <span className="sr-only">Tulis pesan</span>
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            maxLength={4000}
            placeholder={`Tulis pesan untuk ${participantName}…`}
            className="max-h-32 min-h-12 w-full resize-none rounded-pill border border-line-strong bg-field px-4 py-3 text-base text-ink outline-none placeholder:text-ink-subtle focus:border-accent"
          />
        </label>
        <button
          type="submit"
          disabled={isSending || draft.trim().length === 0}
          aria-label="Kirim pesan"
          className="flex size-12 shrink-0 items-center justify-center rounded-pill bg-accent text-accent-contrast transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M3 10l14-7-5 14-2-6-7-1z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-accent">
          {error}
        </p>
      ) : null}
    </form>
  );
}
