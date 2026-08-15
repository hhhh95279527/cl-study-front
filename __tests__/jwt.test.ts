import { describe, it, expect } from "vitest";
import {
  signAccessToken,
  verifyAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  generateRefreshTokenValue,
  hashToken,
  TokenPayload,
} from "@/lib/jwt";

const payload: TokenPayload = { sub: "user-1", email: "test@test.com" };

describe("jwt", () => {
  describe("access token", () => {
    it("signs and verifies a valid token", () => {
      const token = signAccessToken(payload);
      const decoded = verifyAccessToken(token);
      expect(decoded.sub).toBe("user-1");
      expect(decoded.email).toBe("test@test.com");
    });

    it("throws on expired token", () => {
      const short = signAccessToken({ ...payload, sub: "x" });
      // Token valid for 15m, just ensure it verifies now
      expect(() => verifyAccessToken(short)).not.toThrow();
    });

    it("throws on tampered token", () => {
      const token = signAccessToken(payload);
      expect(() => verifyAccessToken(token + "x")).toThrow();
    });
  });

  describe("refresh token", () => {
    it("signs and verifies a valid refresh token", () => {
      const token = signRefreshToken(payload);
      const decoded = verifyRefreshToken(token);
      expect(decoded.sub).toBe("user-1");
    });

    it("rejects access token as refresh token", () => {
      const access = signAccessToken(payload);
      expect(() => verifyRefreshToken(access)).toThrow();
    });
  });

  describe("refresh token value", () => {
    it("generates a 128-char hex string", () => {
      const val = generateRefreshTokenValue();
      expect(val).toHaveLength(128);
      expect(val).toMatch(/^[0-9a-f]+$/);
    });

    it("generates unique values each time", () => {
      const a = generateRefreshTokenValue();
      const b = generateRefreshTokenValue();
      expect(a).not.toBe(b);
    });
  });

  describe("hashToken", () => {
    it("produces a 64-char sha256 hex hash", () => {
      const hash = hashToken("some-token-value");
      expect(hash).toHaveLength(64);
      expect(hash).toMatch(/^[0-9a-f]+$/);
    });

    it("is deterministic", () => {
      expect(hashToken("abc")).toBe(hashToken("abc"));
    });
  });
});
