import { z } from "zod";

export const registrationRoleSchema = z.enum(["user", "artist"]);
export type RegistrationRole = z.infer<typeof registrationRoleSchema>;

export const REGISTRATION_ROLE_CONTEXT_KEY = "registrationRole";

export function resolveRegistrationRole(value: unknown): RegistrationRole {
  const parsedRole = registrationRoleSchema.safeParse(value);
  return parsedRole.success ? parsedRole.data : "user";
}
