import { chatErrorResponseSchema } from "@/features/chat/schema";

export function chatErrorResponse(
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string[]>,
) {
  return Response.json(
    chatErrorResponseSchema.parse({
      ok: false,
      error: {
        code,
        message,
        ...(fields ? { fields } : {}),
      },
    }),
    { status },
  );
}

export type JsonBodyResult = { success: true; data: unknown } | { success: false };

export async function readJsonBody(request: Request): Promise<JsonBodyResult> {
  try {
    return { success: true, data: await request.json() };
  } catch {
    return { success: false };
  }
}
