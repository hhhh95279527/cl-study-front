import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { hashToken } from "@/lib/jwt";

export async function DELETE(request: NextRequest) {
  const cookieStore = await cookies();
  const refreshTokenValue = cookieStore.get("refresh_token")?.value;

  if (refreshTokenValue) {
    const tokenHash = hashToken(refreshTokenValue);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revoked: false },
      data: { revoked: true },
    });
  }

  cookieStore.set("access_token", "", {
    httpOnly: true,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });
  cookieStore.set("refresh_token", "", {
    httpOnly: true,
    path: "/api/auth",
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });

  return NextResponse.json({ success: true });
}
