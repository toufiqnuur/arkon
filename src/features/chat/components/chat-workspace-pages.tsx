"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import {
  chatConversationsQueryKey,
  chatConversationsQueryOptions,
  chatMessagesQueryKey,
  chatMessagesQueryOptions,
  createChatConversation,
  markChatConversationRead,
  sendChatMessage,
} from "@/features/chat/queries/client-queries";
import type { ChatConversation, ChatMessage, ChatMessagesData } from "@/features/chat/schema";
import { useChatRealtime } from "../hooks/use-chat-realtime";
import { type ChatConversationFilter, ChatConversationList } from "./chat-conversation-list";
import { ChatThread } from "./chat-thread";

const DESKTOP_MEDIA_QUERY = "(min-width: 721px)";

function subscribeToDesktopMedia(callback: () => void) {
  const mediaQueryList = window.matchMedia(DESKTOP_MEDIA_QUERY);
  mediaQueryList.addEventListener("change", callback);
  return () => mediaQueryList.removeEventListener("change", callback);
}

function ChatWorkspaceSkeleton() {
  return (
    <div
      className="grid min-h-140 overflow-hidden rounded-2xl border border-line bg-surface lg:grid-cols-[340px_minmax(0,1fr)]"
      role="status"
      aria-label="Memuat percakapan"
    >
      <div className="border-r border-line p-5">
        <div className="h-8 w-28 animate-pulse rounded bg-track" />
        <div className="mt-4 h-11 animate-pulse rounded-pill bg-track" />
        <div className="mt-6 space-y-4">
          <div className="h-16 animate-pulse rounded-lg bg-track" />
          <div className="h-16 animate-pulse rounded-lg bg-track" />
          <div className="h-16 animate-pulse rounded-lg bg-track" />
        </div>
      </div>
      <div className="hidden p-6 lg:block">
        <div className="h-16 animate-pulse rounded-lg bg-track" />
        <div className="mt-8 ml-auto h-20 w-2/3 animate-pulse rounded-lg bg-track" />
        <div className="mt-4 h-16 w-1/2 animate-pulse rounded-lg bg-track" />
      </div>
    </div>
  );
}

function appendUniqueMessage(messages: ChatMessage[], message: ChatMessage) {
  if (messages.some((existingMessage) => existingMessage.id === message.id)) {
    return messages;
  }

  return [...messages, message].sort((left, right) =>
    left.createdAt.localeCompare(right.createdAt),
  );
}

export function ChatWorkspace({
  viewerId,
  initialArtistSlug,
}: {
  viewerId: string;
  initialArtistSlug?: string;
}) {
  const queryClient = useQueryClient();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [filter, setFilter] = useState<ChatConversationFilter>("all");
  const [search, setSearch] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);
  const [pageError, setPageError] = useState<string | null>(null);
  const initialConversationCreatedRef = useRef(false);

  const conversationsQuery = useQuery(chatConversationsQueryOptions);
  const conversations = useMemo(
    () => conversationsQuery.data?.conversations ?? [],
    [conversationsQuery.data],
  );
  const isDesktop = useSyncExternalStore(
    subscribeToDesktopMedia,
    () => window.matchMedia(DESKTOP_MEDIA_QUERY).matches,
    () => false,
  );
  const messagesQuery = useQuery({
    ...chatMessagesQueryOptions(selectedConversationId ?? ""),
    enabled: selectedConversationId !== null,
  });

  const sendMutation = useMutation({
    mutationFn: ({ conversationId, body }: { conversationId: string; body: string }) =>
      sendChatMessage(conversationId, { body }),
    onSuccess: async (message) => {
      queryClient.setQueryData<ChatMessagesData>(
        [...chatMessagesQueryKey, message.conversationId],
        (current) => ({
          messages: appendUniqueMessage(current?.messages ?? [], message),
        }),
      );
      await queryClient.invalidateQueries({ queryKey: chatConversationsQueryKey });
    },
    onError: (error) => {
      setSendError(error instanceof Error ? error.message : "Gagal mengirim pesan.");
    },
  });

  const createMutation = useMutation({
    mutationFn: (artistSlug: string) => createChatConversation({ artistSlug }),
    onSuccess: async (conversation) => {
      setSelectedConversationId(conversation.id);
      await queryClient.invalidateQueries({ queryKey: chatConversationsQueryKey });
    },
    onError: (error) => {
      setPageError(error instanceof Error ? error.message : "Gagal membuka percakapan.");
    },
  });

  const handleRealtimeMessage = useCallback(
    (message: ChatMessage) => {
      queryClient.setQueryData<ChatMessagesData>(
        [...chatMessagesQueryKey, message.conversationId],
        (current) => ({
          messages: appendUniqueMessage(current?.messages ?? [], message),
        }),
      );

      queryClient.setQueryData<{ conversations: ChatConversation[] }>(
        chatConversationsQueryKey,
        (current) => {
          if (!current) {
            return current;
          }

          return {
            conversations: current.conversations.map((conversation) =>
              conversation.id === message.conversationId
                ? {
                    ...conversation,
                    lastMessage: message,
                    lastMessageAt: message.createdAt,
                    unreadCount:
                      message.senderId === viewerId || conversation.id === selectedConversationId
                        ? 0
                        : conversation.unreadCount + 1,
                  }
                : conversation,
            ),
          };
        },
      );
    },
    [queryClient, selectedConversationId, viewerId],
  );

  const realtimeStatus = useChatRealtime(selectedConversationId, handleRealtimeMessage);

  const [autoSelectedConversationId, setAutoSelectedConversationId] = useState<string | null>(null);
  const firstConversationId = conversations[0]?.id ?? null;

  if (autoSelectedConversationId !== firstConversationId) {
    setAutoSelectedConversationId(firstConversationId);
    setSelectedConversationId((current) => current ?? (isDesktop ? firstConversationId : null));
  }

  useEffect(() => {
    if (!initialArtistSlug || initialConversationCreatedRef.current) {
      return;
    }

    initialConversationCreatedRef.current = true;
    createMutation.mutate(initialArtistSlug);
  }, [createMutation, initialArtistSlug]);

  useEffect(() => {
    if (!selectedConversationId) {
      return;
    }

    void markChatConversationRead(selectedConversationId)
      .then(() => {
        queryClient.setQueryData<{ conversations: ChatConversation[] }>(
          chatConversationsQueryKey,
          (current) =>
            current
              ? {
                  conversations: current.conversations.map((conversation) =>
                    conversation.id === selectedConversationId
                      ? { ...conversation, unreadCount: 0 }
                      : conversation,
                  ),
                }
              : current,
        );
      })
      .catch(() => undefined);
  }, [queryClient, selectedConversationId]);

  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedConversationId,
  );

  async function handleSend(body: string): Promise<boolean> {
    if (!selectedConversationId) {
      return false;
    }

    setSendError(null);

    try {
      await sendMutation.mutateAsync({ conversationId: selectedConversationId, body });
      return true;
    } catch {
      return false;
    }
  }

  if (conversationsQuery.isPending) {
    return <ChatWorkspaceSkeleton />;
  }

  if (conversationsQuery.isError) {
    return (
      <div className="rounded-xl border border-line-strong bg-track p-5">
        <h1 className="font-semibold text-accent">Percakapan gagal dimuat</h1>
        <p className="mt-1 text-sm text-accent">Silakan coba muat ulang halaman.</p>
        <button
          type="button"
          onClick={() => void conversationsQuery.refetch()}
          className="mt-4 rounded-pill bg-inverse px-4 py-2 text-sm font-medium text-ink-inverse"
        >
          Coba lagi
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {pageError ? (
        <p
          role="alert"
          className="rounded-pill border border-line-strong bg-track px-4 py-3 text-sm text-accent"
        >
          {pageError}
        </p>
      ) : null}

      <div className="grid min-h-140 overflow-hidden rounded-2xl border border-line bg-surface lg:h-170 lg:grid-cols-[340px_minmax(0,1fr)]">
        <ChatConversationList
          conversations={conversations}
          selectedConversationId={selectedConversationId}
          filter={filter}
          search={search}
          onFilterChange={setFilter}
          onSearchChange={setSearch}
          onSelect={(conversationId) => {
            setSelectedConversationId(conversationId);
            setSendError(null);
          }}
        />

        {selectedConversation ? (
          <ChatThread
            conversation={selectedConversation}
            messages={messagesQuery.data?.messages ?? []}
            viewerId={viewerId}
            isLoading={messagesQuery.isPending}
            isSending={sendMutation.isPending}
            sendError={sendError}
            realtimeStatus={realtimeStatus}
            onBack={() => {
              setSelectedConversationId(null);
              setSendError(null);
            }}
            onSend={handleSend}
          />
        ) : (
          <section className="hidden min-h-0 items-center justify-center bg-canvas px-8 text-center lg:flex">
            <div>
              <p className="font-serif text-2xl font-medium text-ink">Pilih percakapan</p>
              <p className="mt-2 text-sm text-ink-muted">
                Pilih salah satu percakapan dari daftar untuk melihat pesannya.
              </p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
