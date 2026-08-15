import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  signAccessToken,
  generateRefreshTokenValue,
  hashToken,
} from "@/lib/jwt";

export async function POST(request: NextRequest) {
  const cookieStore = await cookies();
  const refreshTokenValue = cookieStore.get("refresh_token")?.value;

  if (!refreshTokenValue) {
    return NextResponse.json({ error: "缺少 Refresh Token" }, { status: 401 });
  }

  const tokenHash = hashToken(refreshTokenValue);

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash },
  });

  if (!stored || stored.revoked || stored.expiresAt < new Date()) {
    if (stored) {
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revoked: false },
        data: { revoked: true },
      });
    }
    return NextResponse.json({ error: "Token 无效或已过期" }, { status: 401 });
  }

  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revoked: true },
  });

  const user = await prisma.user.findUnique({ where: { id: stored.userId } });
  if (!user) {
    return NextResponse.json({ error: "用户不存在" }, { status: 401 });
  }

  const payload = { sub: user.id, email: user.email };

  const accessToken = signAccessToken(payload);
  const newRefreshValue = generateRefreshTokenValue();
  const newRefreshHash = hashToken(newRefreshValue);

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: newRefreshHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 15 * 60,
  });
  cookieStore.set("refresh_token", newRefreshValue, {
    httpOnly: true,
    path: "/api/auth",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60,
  });

  return NextResponse.json({ success: true });
}
