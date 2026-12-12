import { verifyRealtimeToken } from "@/features/chat/lib/realtime-token";

export function getBearerChatUserId(request: Request) {
  const authorization = request.headers.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return null;
  }

  return verifyRealtimeToken(authorization.slice("Bearer ".length))?.sub ?? null;
}
