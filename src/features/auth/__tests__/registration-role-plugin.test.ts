import { beforeEach, describe, expect, it, vi } from "vitest";

const addOAuthServerContext = vi.hoisted(() => vi.fn());

vi.mock("better-auth/api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("better-auth/api")>();
  return {
    ...actual,
    addOAuthServerContext,
  };
});

const { REGISTRATION_ROLE_CONTEXT_KEY } = await import("@/lib/auth/registration-role");
const { registrationRolePlugin } = await import("@/lib/auth/registration-role-plugin");

function getRegistrationHandler() {
  const [registrationHook] = registrationRolePlugin().hooks.before;
  if (!registrationHook) {
    throw new Error("Registration role hook tidak ditemukan.");
  }

  return registrationHook.handler;
}

beforeEach(() => {
  addOAuthServerContext.mockReset();
});

describe("registrationRolePlugin", () => {
  it("menyimpan role pendaftaran tepercaya di OAuth context", async () => {
    await getRegistrationHandler()({
      body: {
        requestSignUp: true,
        additionalData: { role: "artist" },
      },
      context: {},
      options: {},
    } as never);

    expect(addOAuthServerContext).toHaveBeenCalledWith({
      [REGISTRATION_ROLE_CONTEXT_KEY]: "artist",
    });
  });

  it("mengabaikan login yang bukan pendaftaran", async () => {
    await getRegistrationHandler()({
      body: {
        additionalData: { role: "artist" },
      },
      context: {},
      options: {},
    } as never);

    expect(addOAuthServerContext).not.toHaveBeenCalled();
  });

  it("menolak role pendaftaran yang tidak valid", async () => {
    await expect(
      getRegistrationHandler()({
        body: {
          requestSignUp: true,
          additionalData: { role: "admin" },
        },
        context: {},
        options: {},
      } as never),
    ).rejects.toThrow("Jenis akun tidak valid.");
  });
});
