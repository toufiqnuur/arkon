import { APIError, addOAuthServerContext, createAuthMiddleware } from "better-auth/api";

import {
  REGISTRATION_ROLE_CONTEXT_KEY,
  registrationRoleSchema,
} from "@/lib/auth/registration-role";

export function registrationRolePlugin() {
  return {
    id: "registration-role" as const,
    hooks: {
      before: [
        {
          matcher: (context: { path?: string }) => context.path === "/sign-in/social",
          handler: createAuthMiddleware(async (ctx) => {
            if (ctx.body?.requestSignUp !== true) {
              return;
            }

            const parsedRole = registrationRoleSchema.safeParse(ctx.body?.additionalData?.role);

            if (!parsedRole.success) {
              throw new APIError("BAD_REQUEST", {
                code: "INVALID_REGISTRATION_ROLE",
                message: "Jenis akun tidak valid.",
              });
            }

            await addOAuthServerContext({
              [REGISTRATION_ROLE_CONTEXT_KEY]: parsedRole.data,
            });
          }),
        },
      ],
    },
  };
}
