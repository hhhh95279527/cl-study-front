import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import {
  signAccessToken,
  generateRefreshTokenValue,
  hashToken,
} from "@/lib/jwt";

const MAX_DEVICES = 5;

const loginRateLimit = new Map<string, { count: number; lockUntil: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginRateLimit.get(ip);

  if (entry && entry.lockUntil > now) return false;

  if (!entry || entry.lockUntil < now) {
    loginRateLimit.set(ip, { count: 1, lockUntil: 0 });
    return true;
  }

  entry.count++;
  if (entry.count > 5) {
    entry.lockUntil = now + 15 * 60 * 1000;
    return false;
  }

  return true;
}

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: "尝试次数过多，请15分钟后再试" },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "邮箱或密码错误" }, { status: 401 });
    }

    const tokenCount = await prisma.refreshToken.count({
      where: { userId: user.id, revoked: false },
    });

    if (tokenCount >= MAX_DEVICES) {
      await prisma.refreshToken.updateMany({
        where: { userId: user.id, revoked: false },
        data: { revoked: true },
      });
    }

    const payload = { sub: user.id, email: user.email };

    const accessToken = signAccessToken(payload);
    const refreshTokenValue = generateRefreshTokenValue();
    const refreshTokenHash = hashToken(refreshTokenValue);

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: refreshTokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    const cookieStore = await cookies();
    cookieStore.set("access_token", accessToken, {
      httpOnly: true,
      path: "/",
      secure: process.env.COOKIE_SECURE !== "false",
      sameSite: "lax",
      maxAge: 15 * 60,
    });
    cookieStore.set("refresh_token", refreshTokenValue, {
      httpOnly: true,
      path: "/api/auth",
      secure: process.env.COOKIE_SECURE !== "false",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
    });

    return NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email },
    });
  } catch {
    return NextResponse.json({ error: "服务器错误" }, { status: 500 });
  }
}
