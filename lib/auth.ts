import { cookies } from "next/headers";
import { verifyAccessToken } from "./jwt";

export async function getUserId(): Promise<string> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  if (!accessToken) throw new Error("未认证");

  const payload = verifyAccessToken(accessToken);
  return payload.sub;
}
