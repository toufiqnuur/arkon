import type { Metadata } from "next";
import { Suspense } from "react";

import { QueryProvider } from "@/components/providers/query-provider";
import { ChatWorkspace } from "@/features/chat/components/chat-workspace-pages";
import { createChatConversationRequestSchema } from "@/features/chat/schema";
import { requireSession } from "@/lib/auth/guards";

export const metadata: Metadata = {
  title: "Pesan",
};

export default function PesanPage({ searchParams }: PageProps<"/pesan">) {
  return (
    <Suspense fallback={<p className="text-sm text-ink-subtle">Memuat percakapan…</p>}>
      <PesanContent searchParams={searchParams} />
    </Suspense>
  );
}

async function PesanContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await requireSession();
  const params = await searchParams;
  const rawArtistSlug = params.seniman;
  const artistSlug =
    typeof rawArtistSlug === "string"
      ? createChatConversationRequestSchema.shape.artistSlug.safeParse(rawArtistSlug)
      : null;
  const initialArtistSlug =
    session.user.role === "user" && artistSlug?.success ? artistSlug.data : undefined;

  return (
    <QueryProvider>
      <main className="pb-16">
        <div className="container">
          <header className="mb-6">
            <p className="text-sm text-ink-subtle">Percakapan Anda</p>
            <h1 className="mt-1 font-serif text-4xl font-medium text-ink">Pesan</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-muted">
              Bahas kebutuhan, harga, dan jadwal layanan dengan seniman yang Anda temukan.
            </p>
          </header>
          <ChatWorkspace viewerId={session.user.id} initialArtistSlug={initialArtistSlug} />
        </div>
      </main>
    </QueryProvider>
  );
}
