import { z } from "zod";

export const registrationRoleSchema = z.enum(["user", "artist"]);
export const userRoleSchema = registrationRoleSchema.nullable();

export const loginSchema = z.object({
  email: z.email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(128),
  email: z.email("Email tidak valid"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(128, "Password maksimal 128 karakter"),
});

export const profileUpdateSchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter").max(128),
    avatar: z.discriminatedUnion("action", [
      z.object({ action: z.literal("keep") }),
      z.object({ action: z.literal("remove") }),
      z.object({
        action: z.literal("upload"),
        key: z
          .string()
          .regex(
            /^avatars\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|png|webp)$/,
            "Key avatar tidak valid.",
          ),
      }),
    ]),
  })
  .strict();

export const dashboardProfileSchema = z
  .object({
    user: z.object({
      id: z.uuid(),
      name: z.string().min(1),
      email: z.email(),
      emailVerified: z.boolean(),
      image: z.url().nullable(),
      role: userRoleSchema,
      createdAt: z.iso.datetime(),
    }),
    providers: z.array(z.string().min(1)),
    artistPage: z
      .object({
        id: z.uuid(),
        slug: z.string(),
        displayName: z.string().min(1),
        isPublished: z.boolean(),
      })
      .nullable(),
  })
  .meta({ id: "DashboardProfile" });

export const dashboardProfileResponseSchema = z
  .object({
    ok: z.literal(true),
    data: dashboardProfileSchema,
  })
  .meta({ id: "DashboardProfileResponse" });

export const accountProfileSchema = z
  .object({
    user: z.object({
      id: z.uuid(),
      name: z.string().min(1),
      email: z.email(),
      emailVerified: z.boolean(),
      image: z.url().nullable(),
      role: userRoleSchema,
      createdAt: z.iso.datetime(),
    }),
    providers: z.array(z.string().min(1)),
  })
  .meta({ id: "AccountProfile" });

export const accountProfileResponseSchema = z
  .object({
    ok: z.literal(true),
    data: accountProfileSchema,
  })
  .meta({ id: "AccountProfileResponse" });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
export type ProfileUpdateInput = z.input<typeof profileUpdateSchema>;
export type ProfileUpdateValues = z.output<typeof profileUpdateSchema>;
export type DashboardProfile = z.output<typeof dashboardProfileSchema>;
export type AccountProfile = z.output<typeof accountProfileSchema>;
