import { Suspense } from "react";

import { ChatWorkspace } from "@/features/chat/components/chat-workspace-pages";
import { requireRole } from "@/lib/auth/guards";

export const instant = false;

async function DashboardChatContent() {
  const session = await requireRole("artist");

  return (
    <div className="space-y-5">
      <header>
        <p className="text-sm text-ink-subtle">Komunikasi pelanggan</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Pesan</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Tinjau pertanyaan pelanggan dan balas dari satu tempat.
        </p>
      </header>
      <ChatWorkspace viewerId={session.user.id} />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<p className="text-sm text-ink-subtle">Memuat percakapan…</p>}>
      <DashboardChatContent />
    </Suspense>
  );
}
