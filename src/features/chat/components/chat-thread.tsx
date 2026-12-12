"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import type { ChatRealtimeStatus } from "@/features/chat/components/use-chat-realtime";
import type { ChatConversation, ChatMessage } from "@/features/chat/schema";

import { ChatAvatar } from "./chat-avatar";
import { ChatComposer } from "./chat-composer";

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const dayFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const realtimeStatusLabels: Record<ChatRealtimeStatus, string> = {
  connecting: "Menyambung",
  connected: "Terhubung",
  reconnecting: "Menyambung ulang",
  offline: "Offline",
  unsupported: "Realtime belum aktif",
};

function formatDay(value: string) {
  const date = new Date(value);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayDifference = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / (24 * 60 * 60 * 1000),
  );

  if (dayDifference === 0) {
    return "Hari ini";
  }

  if (dayDifference === 1) {
    return "Kemarin";
  }

  return dayFormatter.format(date);
}

function shouldStartNewDay(current: ChatMessage, previous: ChatMessage | undefined) {
  if (!previous) {
    return true;
  }

  const currentDate = new Date(current.createdAt);
  const previousDate = new Date(previous.createdAt);

  return (
    currentDate.getFullYear() !== previousDate.getFullYear() ||
    currentDate.getMonth() !== previousDate.getMonth() ||
    currentDate.getDate() !== previousDate.getDate()
  );
}

export function ChatThread({
  conversation,
  messages,
  viewerId,
  isLoading,
  isSending,
  sendError,
  realtimeStatus,
  onBack,
  onSend,
}: {
  conversation: ChatConversation;
  messages: ChatMessage[];
  viewerId: string;
  isLoading: boolean;
  isSending: boolean;
  sendError: string | null;
  realtimeStatus: ChatRealtimeStatus;
  onBack: () => void;
  onSend: (body: string) => Promise<boolean>;
}) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMessageId = messages.at(-1)?.id;
  const location = conversation.artist.region ?? conversation.artist.city;
  const details = [location, conversation.artist.categoryName].filter(Boolean).join(" · ");

  useEffect(() => {
    if (lastMessageId) {
      messagesEndRef.current?.scrollIntoView({ block: "end" });
    }
  }, [lastMessageId]);

  return (
    <section className="flex min-h-0 min-w-0 flex-col bg-surface" aria-label="Percakapan aktif">
      <header className="flex items-center gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke daftar pesan"
          className="flex size-11 shrink-0 items-center justify-center rounded-pill border border-line-strong bg-field text-ink min-[721px]:hidden"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M12 4l-6 6 6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <ChatAvatar
          name={conversation.participant.name}
          imageUrl={conversation.participant.imageUrl}
          className="size-11"
        />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-serif text-xl font-medium text-ink">
            {conversation.participant.name}
          </h2>
          <p className="truncate font-mono text-[11px] tracking-[0.04em] text-ink-subtle uppercase">
            {details || "Percakapan Arkon"}
          </p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <span
            className={`size-2 rounded-full ${
              realtimeStatus === "connected" ? "bg-feature" : "bg-rating-empty"
            }`}
            aria-hidden="true"
          />
          <span className="text-xs text-ink-subtle">{realtimeStatusLabels[realtimeStatus]}</span>
        </div>
        <Link
          href={`/seniman/${conversation.artist.slug}`}
          className="hidden shrink-0 rounded-pill border border-line-strong px-4 py-2 text-sm font-semibold text-ink hover:border-accent sm:inline-flex"
        >
          Lihat profil
        </Link>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto bg-canvas px-4 py-5 sm:px-6">
        {isLoading ? (
          <div className="space-y-4" role="status" aria-label="Memuat pesan">
            <div className="h-20 w-2/3 animate-pulse rounded-lg bg-track" />
            <div className="ml-auto h-16 w-3/5 animate-pulse rounded-lg bg-track" />
            <div className="h-24 w-1/2 animate-pulse rounded-lg bg-track" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full min-h-48 items-center justify-center px-6 text-center">
            <div>
              <p className="font-serif text-xl font-medium text-ink">
                Mulai percakapan dengan {conversation.participant.name}
              </p>
              <p className="mt-2 text-sm leading-6 text-ink-muted">
                Tanyakan layanan, harga, atau jadwal yang tersedia.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-3" aria-live="polite">
            {messages.map((message, index) => {
              const isOwnMessage = message.senderId === viewerId;
              const previousMessage = messages[index - 1];
              const showDay = shouldStartNewDay(message, previousMessage);

              return (
                <div key={message.id} className="contents">
                  {showDay ? (
                    <span className="self-center rounded-pill bg-surface px-3 py-1 font-mono text-[11px] text-ink-subtle">
                      {formatDay(message.createdAt)}
                    </span>
                  ) : null}
                  <div
                    className={`max-w-[85%] rounded-lg px-4 py-3 text-[15px] leading-6 sm:max-w-[70%] ${
                      isOwnMessage
                        ? "self-end rounded-br-sm bg-accent text-accent-contrast"
                        : "self-start rounded-bl-sm border border-line bg-surface text-ink"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.body}</p>
                    <time
                      dateTime={message.createdAt}
                      className="mt-1 block font-mono text-[11px] opacity-75"
                    >
                      {timeFormatter.format(new Date(message.createdAt))}
                    </time>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <ChatComposer
        participantName={conversation.participant.name}
        isSending={isSending}
        error={sendError}
        onSend={onSend}
      />
    </section>
  );
}
