const BASE = "/api";

async function request<T = any>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const resp = await fetch(`${BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (resp.status === 401) {
    window.location.href = "/login";
    throw new Error("未登录");
  }

  const data = await resp.json();
  if (!resp.ok) throw new Error(data.error || "请求失败");
  return data;
}

export const api = {
  getHistory: () => request("/chat/history"),
  clearHistory: () => request("/chat/history", { method: "DELETE" }),
  getSessions: () => request("/chat/sessions"),
  login: (email: string, password: string) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (email: string, password: string) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => request("/auth/logout", { method: "DELETE" }),
  refresh: () => request("/auth/refresh", { method: "POST" }),
  health: () => request("/health"),
};
