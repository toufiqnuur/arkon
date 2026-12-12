import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { Duplex } from "node:stream";

import { config } from "dotenv";
import next from "next";
import { type RawData, WebSocket, WebSocketServer } from "ws";
import {
  verifyChatPublishSignature,
  verifyRealtimeToken,
} from "./src/features/chat/lib/realtime-token";
import {
  chatInternalPublishEventSchema,
  chatRealtimeClientEventSchema,
  chatRealtimeServerEventSchema,
} from "./src/features/chat/schema";

config({ path: ".env.local", quiet: true });

interface ChatClientState {
  userId: string;
  token: string;
  conversationIds: Set<string>;
  alive: boolean;
}

const development = process.env.NODE_ENV !== "production";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const hostname = process.env.SERVER_HOSTNAME ?? "0.0.0.0";
const internalUrl = `http://127.0.0.1:${port}`;

process.env.LOCAL_CHAT_INTERNAL_URL = internalUrl;

const nextApp = next({ dev: development, hostname, port });
const nextRequestHandler = nextApp.getRequestHandler();
const websocketServer = new WebSocketServer({ noServer: true, maxPayload: 16 * 1024 });
const clients = new Map<WebSocket, ChatClientState>();

function sendEvent(socket: WebSocket, event: unknown) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(event));
  }
}

function broadcastMessage(conversationId: string, message: unknown) {
  const event = chatRealtimeServerEventSchema.parse({
    type: "message.created",
    message,
  });

  for (const [socket, state] of clients) {
    if (state.conversationIds.has(conversationId)) {
      sendEvent(socket, event);
    }
  }
}

async function readRequestBody(request: IncomingMessage) {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;

    if (size > 64 * 1024) {
      throw new Error("PAYLOAD_TOO_LARGE");
    }

    chunks.push(buffer);
  }

  return Buffer.concat(chunks).toString("utf8");
}

async function handlePublishRequest(request: IncomingMessage, response: ServerResponse) {
  try {
    const payload = await readRequestBody(request);
    const signature = request.headers["x-arkon-chat-signature"];
    const normalizedSignature = Array.isArray(signature) ? signature[0] : signature;

    if (!verifyChatPublishSignature(payload, normalizedSignature ?? null)) {
      response.writeHead(401, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ ok: false, error: "Unauthorized" }));
      return;
    }

    const parsed = chatInternalPublishEventSchema.safeParse(JSON.parse(payload));

    if (!parsed.success) {
      response.writeHead(400, { "Content-Type": "application/json" });
      response.end(JSON.stringify({ ok: false, error: "Invalid event" }));
      return;
    }

    broadcastMessage(parsed.data.conversationId, parsed.data.message);
    response.writeHead(202, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ ok: true }));
  } catch {
    response.writeHead(400, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ ok: false, error: "Invalid event" }));
  }
}

async function canSubscribe(token: string, conversationId: string) {
  try {
    const response = await fetch(`${internalUrl}/api/conversations/${conversationId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: AbortSignal.timeout(3000),
    });

    return response.ok;
  } catch {
    return false;
  }
}

async function handleClientMessage(socket: WebSocket, rawMessage: Buffer) {
  const state = clients.get(socket);

  if (!state) {
    return;
  }

  let decoded: unknown;

  try {
    decoded = JSON.parse(rawMessage.toString("utf8"));
  } catch {
    sendEvent(socket, {
      type: "error",
      code: "INVALID_EVENT",
      message: "Format realtime tidak valid.",
    });
    return;
  }

  const parsed = chatRealtimeClientEventSchema.safeParse(decoded);

  if (!parsed.success) {
    sendEvent(socket, {
      type: "error",
      code: "INVALID_EVENT",
      message: "Format realtime tidak valid.",
    });
    return;
  }

  if (parsed.data.type === "ping") {
    sendEvent(socket, { type: "pong" });
    return;
  }

  const isAuthorized = await canSubscribe(state.token, parsed.data.conversationId);

  if (!isAuthorized) {
    sendEvent(socket, {
      type: "error",
      code: "FORBIDDEN",
      message: "Anda tidak memiliki akses ke percakapan ini.",
    });
    return;
  }

  // UI hanya menampilkan satu percakapan aktif, jadi subscription diganti.
  state.conversationIds.clear();
  state.conversationIds.add(parsed.data.conversationId);
  sendEvent(socket, {
    type: "conversation.subscribed",
    conversationId: parsed.data.conversationId,
  });
}

function rejectUpgrade(socket: Duplex, status: number, message: string) {
  socket.write(
    `HTTP/1.1 ${status} ${message}\r\nConnection: close\r\nContent-Type: text/plain\r\n\r\n${message}`,
  );
  socket.destroy();
}

function isAllowedOrigin(request: IncomingMessage) {
  const origin = request.headers.origin;

  if (!origin) {
    return true;
  }

  try {
    return new URL(origin).host === request.headers.host;
  } catch {
    return false;
  }
}

await nextApp.prepare();
const nextUpgradeHandler = nextApp.getUpgradeHandler();

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url ?? "/", internalUrl).pathname;

  if (pathname === "/api/chat/publish" && request.method === "POST") {
    await handlePublishRequest(request, response);
    return;
  }

  await nextRequestHandler(request, response);
});

server.on("upgrade", (request, socket, head) => {
  const url = new URL(request.url ?? "/", internalUrl);

  if (url.pathname !== "/api/chat/ws") {
    void nextUpgradeHandler(request, socket, head);
    return;
  }

  if (!isAllowedOrigin(request)) {
    rejectUpgrade(socket, 403, "Forbidden");
    return;
  }

  const token = url.searchParams.get("token");
  const payload = token ? verifyRealtimeToken(token) : null;

  if (!payload || !token) {
    rejectUpgrade(socket, 401, "Unauthorized");
    return;
  }

  websocketServer.handleUpgrade(request, socket, head, (websocket) => {
    registerClient(websocket, payload.sub, token, payload.exp);
  });
});

function registerClient(socket: WebSocket, userId: string, token: string, expiresAt: number) {
  clients.set(socket, {
    userId,
    token,
    conversationIds: new Set(),
    alive: true,
  });

  // Token akses hanya berlaku singkat, jadi koneksi ditutup agar klien mengambil
  // token baru sebelum subscribe berikutnya.
  const expiryTimer = setTimeout(
    () => socket.close(4001, "Token expired"),
    Math.max(0, expiresAt - Date.now()),
  );

  sendEvent(socket, { type: "ready" });
  socket.on("pong", () => {
    const state = clients.get(socket);

    if (state) {
      state.alive = true;
    }
  });
  socket.on("message", (rawMessage: RawData) => {
    const buffer = Buffer.isBuffer(rawMessage)
      ? rawMessage
      : Array.isArray(rawMessage)
        ? Buffer.concat(rawMessage)
        : Buffer.from(rawMessage);
    void handleClientMessage(socket, buffer);
  });
  socket.on("close", () => {
    clearTimeout(expiryTimer);
    clients.delete(socket);
  });
  socket.on("error", () => {
    clearTimeout(expiryTimer);
    clients.delete(socket);
  });
}

const heartbeat = setInterval(() => {
  for (const [socket, state] of clients) {
    if (!state.alive) {
      socket.terminate();
      clients.delete(socket);
      continue;
    }

    state.alive = false;
    socket.ping();
  }
}, 30_000);

server.listen(port, hostname, () => {
  console.log(`> Arkon siap di http://localhost:${port}`);
  console.log(`> Realtime chat lokal: ws://localhost:${port}/api/chat/ws`);
});

async function shutdown() {
  clearInterval(heartbeat);

  for (const socket of clients.keys()) {
    socket.close(1001, "Server shutting down");
  }

  websocketServer.close();
  await nextApp.close();
  server.close(() => process.exit(0));
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
