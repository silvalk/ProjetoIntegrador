import { describe, expect, it } from "vitest";
import { getSessionCookieOptions } from "./cookies";

describe("cookie de sessão", () => {
  it("usa SameSite=Lax e não exige HTTPS no servidor local", () => {
    const options = getSessionCookieOptions({ protocol: "http", headers: {} } as any);
    expect(options).toMatchObject({ sameSite: "lax", secure: false, httpOnly: true });
  });

  it("mantém SameSite=None e Secure em HTTPS", () => {
    const options = getSessionCookieOptions({ protocol: "https", headers: {} } as any);
    expect(options).toMatchObject({ sameSite: "none", secure: true, httpOnly: true });
  });
});
