"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useChatStore } from "@/stores/chat";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(v: string): string | null {
  if (!v) return "请输入邮箱";
  if (!EMAIL_RE.test(v)) return "邮箱格式不正确";
  return null;
}

function validatePassword(v: string, mode: "login" | "register"): string | null {
  if (!v) return "请输入密码";
  if (mode === "register") {
    if (v.length < 8) return "密码至少8位";
    if (!/[a-zA-Z]/.test(v)) return "密码需包含字母";
    if (!/[0-9]/.test(v)) return "密码需包含数字";
  }
  return null;
}

export default function LoginPage() {
  const router = useRouter();
  const clearMessages = useChatStore((s) => s.clearMessages);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password, mode);
    setFieldErrors({ email: emailErr || undefined, password: pwdErr || undefined });
    if (emailErr || pwdErr) return;

    setLoading(true);
    try {
      if (mode === "register") {
        await api.register(email, password);
        setMode("login");
        setError("");
      } else {
        await api.login(email, password);
        clearMessages();
        router.push("/");
      }
    } catch (err) {
      setError((err as Error).message || "操作失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Card className="w-full max-w-md shadow-lg shadow-primary/5">
        <CardHeader className="text-center pb-6">
          <CardTitle className="text-2xl font-bold">旅途</CardTitle>
          <CardDescription>AI 旅行规划助手</CardDescription>
        </CardHeader>

        <CardContent>
          {/* Tabs */}
          <div className="flex border-b mb-8">
            <button
              onClick={() => { setMode("login"); setError(""); setFieldErrors({}); }}
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                mode === "login"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              登录
            </button>
            <button
              onClick={() => { setMode("register"); setError(""); setFieldErrors({}); }}
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                mode === "register"
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              注册
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2.5">
              <label className="text-sm font-medium">邮箱</label>
              <Input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: undefined })); }}
                placeholder="请输入邮箱"
                className={fieldErrors.email ? "border-destructive" : ""}
              />
              {fieldErrors.email && (
                <p className="text-xs text-destructive">{fieldErrors.email}</p>
              )}
            </div>

            <div className="space-y-2.5">
              <label className="text-sm font-medium">密码</label>
              <div className="relative">
                <Input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: undefined })); }}
                  placeholder={mode === "register" ? "至少8位，含字母和数字" : "请输入密码"}
                  className={`pr-10 ${fieldErrors.password ? "border-destructive" : ""}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                >
                  {showPwd ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243a9.7 9.7 0 01-4.243-4.243M21 12c0 1.477-.379 2.887-1.037 4.107M3 3l18 18" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-destructive">{fieldErrors.password}</p>
              )}
            </div>

            {error && (
              <p className="text-sm text-destructive bg-destructive/10 px-3 py-2.5 rounded-lg">
                {error}
              </p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? "处理中..." : mode === "login" ? "登录" : "注册"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
