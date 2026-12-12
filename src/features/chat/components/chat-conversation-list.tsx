"use client";

import type { ChatConversation } from "@/features/chat/schema";

import { ChatAvatar } from "./chat-avatar";

const timeFormatter = new Intl.DateTimeFormat("id-ID", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});

const weekdayFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
});

function formatConversationTime(value: string) {
  const date = new Date(value);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const dayDifference = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / (24 * 60 * 60 * 1000),
  );

  if (dayDifference === 0) {
    return timeFormatter.format(date);
  }

  if (dayDifference === 1) {
    return "Kemarin";
  }

  if (dayDifference < 7) {
    return weekdayFormatter.format(date);
  }

  return dateFormatter.format(date);
}

export type ChatConversationFilter = "all" | "unread";

export function ChatConversationList({
  conversations,
  selectedConversationId,
  filter,
  search,
  onFilterChange,
  onSearchChange,
  onSelect,
}: {
  conversations: ChatConversation[];
  selectedConversationId: string | null;
  filter: ChatConversationFilter;
  search: string;
  onFilterChange: (filter: ChatConversationFilter) => void;
  onSearchChange: (search: string) => void;
  onSelect: (conversationId: string) => void;
}) {
  const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");
  const visibleConversations = conversations.filter((conversation) => {
    if (filter === "unread" && conversation.unreadCount === 0) {
      return false;
    }

    if (!normalizedSearch) {
      return true;
    }

    return [conversation.participant.name, conversation.lastMessage?.body ?? ""].some((value) =>
      value.toLocaleLowerCase("id-ID").includes(normalizedSearch),
    );
  });

  return (
    <section
      className={`flex min-h-0 flex-col border-r border-line bg-surface ${selectedConversationId ? "hidden min-[721px]:flex" : "flex"}`}
      aria-label="Daftar percakapan"
    >
      <div className="px-5 pt-5 pb-3">
        <h2 className="font-serif text-[26px] leading-tight font-medium text-ink">Pesan</h2>
        <label className="mt-4 block">
          <span className="sr-only">Cari percakapan</span>
          <input
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Cari seniman atau pesan…"
            className="min-h-11 w-full rounded-pill border border-line-strong bg-field px-4 text-[15px] text-ink outline-none placeholder:text-ink-subtle focus:border-accent"
          />
        </label>
        <fieldset className="mt-3">
          <legend className="sr-only">Filter percakapan</legend>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onFilterChange("all")}
              aria-pressed={filter === "all"}
              className={`min-h-9 rounded-pill border px-3.5 text-sm font-medium ${
                filter === "all"
                  ? "border-inverse bg-inverse text-ink-inverse"
                  : "border-line-strong bg-field text-ink-muted hover:border-accent"
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => onFilterChange("unread")}
              aria-pressed={filter === "unread"}
              className={`min-h-9 rounded-pill border px-3.5 text-sm font-medium ${
                filter === "unread"
                  ? "border-inverse bg-inverse text-ink-inverse"
                  : "border-line-strong bg-field text-ink-muted hover:border-accent"
              }`}
            >
              Belum dibaca
            </button>
          </div>
        </fieldset>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {visibleConversations.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm leading-6 text-ink-subtle">
            {conversations.length === 0
              ? "Belum ada percakapan."
              : "Tidak ada percakapan yang sesuai."}
          </p>
        ) : (
          <ul>
            {visibleConversations.map((conversation) => {
              const isSelected = conversation.id === selectedConversationId;

              return (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(conversation.id)}
                    aria-current={isSelected ? "true" : undefined}
                    className={`flex w-full items-center gap-3 border-l-[3px] px-5 py-3.5 text-left transition-colors ${
                      isSelected
                        ? "border-l-accent bg-canvas text-ink"
                        : "border-l-transparent text-ink hover:bg-canvas"
                    }`}
                  >
                    <ChatAvatar
                      name={conversation.participant.name}
                      imageUrl={conversation.participant.imageUrl}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">
                        {conversation.participant.name}
                      </span>
                      <span className="mt-0.5 block truncate text-sm text-ink-muted">
                        {conversation.lastMessage?.body ?? "Mulai percakapan"}
                      </span>
                    </span>
                    <span className="flex shrink-0 flex-col items-end gap-1.5 self-stretch">
                      <time
                        dateTime={conversation.lastMessageAt}
                        className="font-mono text-[11px] text-ink-subtle"
                      >
                        {formatConversationTime(conversation.lastMessageAt)}
                      </time>
                      {conversation.unreadCount > 0 ? (
                        <span className="flex min-h-5 min-w-5 items-center justify-center rounded-pill bg-accent px-1.5 text-xs font-semibold text-accent-contrast">
                          {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
