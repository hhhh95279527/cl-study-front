import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/password";

describe("password", () => {
  it("hashes a password to a 60-char bcrypt string", async () => {
    const hash = await hashPassword("hello123");
    expect(hash).toMatch(/^\$2[aby]\$\d{2}\$.+/);
    expect(hash.length).toBe(60);
  });

  it("verifies correct password returns true", async () => {
    const hash = await hashPassword("mypassword1");
    const ok = await verifyPassword("mypassword1", hash);
    expect(ok).toBe(true);
  });

  it("verifies wrong password returns false", async () => {
    const hash = await hashPassword("correct1");
    const ok = await verifyPassword("wrong1", hash);
    expect(ok).toBe(false);
  });

  it("produces different hashes for same input (salt)", async () => {
    const h1 = await hashPassword("samepass1");
    const h2 = await hashPassword("samepass1");
    expect(h1).not.toBe(h2);
  });
});
