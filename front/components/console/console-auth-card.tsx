"use client";

import { useState, useTransition } from "react";
import { useConsole } from "@/components/console/console-provider";
import { TurnstileWidget } from "@/components/console/turnstile-widget";

export function ConsoleAuthCard() {
  const {
    status,
    login,
    verify2FA,
    loginPending2FA,
    authError,
    refreshStatus,
  } = useConsole();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [message, setMessage] = useState<string | null>(authError);
  const [isPending, startTransition] = useTransition();

  const turnstileEnabled = Boolean(status?.turnstile_check);
  const turnstileSiteKey = status?.turnstile_site_key || "";
  const systemOrigin =
    status?.server_address ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const notice = message || authError;

  function resetTurnstile() {
    setTurnstileToken("");
  }

  function handlePasswordLogin() {
    setMessage(null);
    startTransition(async () => {
      try {
        if (turnstileEnabled && !turnstileToken) {
          throw new Error("请先完成 Turnstile 校验");
        }

        const result = await login({
          username,
          password,
          turnstileToken,
        });

        if (result.requires2FA) {
          setMessage("检测到 2FA，请输入验证码完成登录");
        }
      } catch (error) {
        const nextMessage =
          error instanceof Error ? error.message : "登录失败，请稍后重试";
        setMessage(nextMessage);
        resetTurnstile();
      }
    });
  }

  function handleTwoFactorVerify() {
    setMessage(null);
    startTransition(async () => {
      try {
        await verify2FA(code);
      } catch (error) {
        const nextMessage =
          error instanceof Error ? error.message : "验证失败，请稍后重试";
        setMessage(nextMessage);
      }
    });
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-5xl items-center justify-center px-4 py-10">
      <div className="panel-surface grid w-full max-w-4xl gap-0 overflow-hidden rounded-[34px] lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative overflow-hidden bg-[radial-gradient(circle_at_top,rgba(56,189,248,0.18),transparent_40%),linear-gradient(135deg,rgba(15,23,42,0.94),rgba(30,41,59,0.92))] p-8 text-white">
          <div className="absolute -left-8 top-10 h-28 w-28 rounded-full bg-info/35 blur-3xl" />
          <div className="absolute bottom-8 right-0 h-36 w-36 rounded-full bg-primary/30 blur-3xl" />
          <p className="text-xs uppercase tracking-[0.28em] text-white/55">
            costllm console
          </p>
          <h1 className="mt-6 text-4xl font-semibold tracking-tight">
            用户控制面板
          </h1>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/70">
            已对齐 `new-api` 的用户侧接口约定。登录成功后会自动写入 `user`
            本地存储并携带 `New-API-User` 头，和原控制台保持一致。
          </p>
          <div className="mt-8 grid gap-3">
            <div className="rounded-[22px] border border-white/10 bg-white/8 p-4">
              <p className="text-sm text-white/55">系统名称</p>
              <p className="mt-2 text-lg font-medium">
                {status?.system_name || "costllm.dev"}
              </p>
            </div>
            <div className="rounded-[22px] border border-white/10 bg-white/8 p-4">
              <p className="text-sm text-white/55">接口入口</p>
              <p className="mt-2 break-all font-mono text-sm text-white/85">
                {systemOrigin}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-base-100/70 p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold">登录</h2>
              <p className="mt-1 text-sm text-base-content/60">
                使用 new-api 账号直接进入控制台。
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm rounded-full"
              onClick={() => {
                setMessage(null);
                void refreshStatus();
              }}
            >
              刷新配置
            </button>
          </div>

          {loginPending2FA ? (
            <div className="space-y-4">
              <label className="form-control">
                <span className="mb-2 text-sm font-medium">2FA 验证码</span>
                <input
                  className="input input-bordered w-full rounded-2xl"
                  placeholder="输入 TOTP 或备用码"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                />
              </label>
              <button
                type="button"
                className="btn btn-primary w-full rounded-2xl"
                disabled={isPending || !code.trim()}
                onClick={handleTwoFactorVerify}
              >
                {isPending ? "验证中..." : "完成 2FA 登录"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <label className="form-control">
                <span className="mb-2 text-sm font-medium">用户名</span>
                <input
                  className="input input-bordered w-full rounded-2xl"
                  placeholder="输入用户名"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </label>
              <label className="form-control">
                <span className="mb-2 text-sm font-medium">密码</span>
                <input
                  type="password"
                  className="input input-bordered w-full rounded-2xl"
                  placeholder="输入密码"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>

              {turnstileEnabled && turnstileSiteKey ? (
                <div className="rounded-[22px] border border-base-300/60 bg-base-100/80 p-3">
                  <TurnstileWidget
                    siteKey={turnstileSiteKey}
                    onVerify={setTurnstileToken}
                    onExpire={resetTurnstile}
                  />
                </div>
              ) : null}

              <button
                type="button"
                className="btn btn-primary w-full rounded-2xl"
                disabled={isPending || !username.trim() || !password.trim()}
                onClick={handlePasswordLogin}
              >
                {isPending ? "登录中..." : "登录控制台"}
              </button>
            </div>
          )}

          {notice ? (
            <div className="mt-4 rounded-[20px] border border-warning/35 bg-warning/10 px-4 py-3 text-sm text-warning-content">
              {notice}
            </div>
          ) : null}

          <div className="mt-6 rounded-[22px] border border-base-300/60 bg-base-100/50 p-4 text-sm text-base-content/60">
            如果你已经在旧版 `new-api` 控制台登录，本页面会优先复用本地存储里的
            `user` 信息；否则可以直接在这里登录。
          </div>
        </div>
      </div>
    </div>
  );
}
