"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { ConsoleAuthCard } from "@/components/console/console-auth-card";
import { cn } from "@/components/console/console-ui";
import { useConsole } from "@/components/console/console-provider";

const navItems = [
  { href: "/console", label: "首页" },
  { href: "/console/funds", label: "资金面板" },
  { href: "/console/api-keys", label: "API Key 面板" },
  { href: "/console/logs", label: "消耗日志" },
];

export function ConsoleLayoutShell({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const { authState, logout, status, user } = useConsole();

  const systemName = status?.system_name || "costllm.dev";
  const showAuth = authState === "anonymous";

  return (
    <div className="page-shell">
      <div className="hero-grid opacity-60" />
      <div className="section-shell flex min-h-screen gap-6 py-6 max-lg:flex-col">
        <aside className="panel-surface sticky top-6 h-fit w-full max-w-[286px] rounded-[30px] p-5 max-lg:max-w-none">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,var(--color-primary),var(--color-info),var(--color-accent))] font-mono text-sm font-semibold tracking-[0.24em] text-white shadow-[0_16px_40px_rgba(15,23,42,0.18)]">
              CL
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-base-content/45">
                Console
              </p>
              <p className="font-semibold">{systemName}</p>
            </div>
          </div>

          <nav className="mt-8 space-y-2">
            {navItems.map((item) => {
              const active =
                item.href === "/console"
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center justify-between rounded-[22px] px-4 py-3 text-sm transition",
                    active
                      ? "bg-primary text-primary-content shadow-[0_18px_32px_rgba(59,130,246,0.22)]"
                      : "bg-base-100/45 text-base-content/70 hover:bg-base-100/80 hover:text-base-content",
                  )}
                >
                  <span>{item.label}</span>
                  <span className="font-mono text-xs">{active ? "ON" : "GO"}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 rounded-[24px] border border-base-300/60 bg-base-100/55 p-4">
            <p className="text-xs uppercase tracking-[0.24em] text-base-content/45">
              Deploy
            </p>
            <p className="mt-2 text-sm text-base-content/70">
              默认对接同域 `/api`，也可通过 `NEXT_PUBLIC_NEW_API_BASE_URL`
              指向独立的 new-api 服务。
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="panel-surface mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[30px] px-5 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-base-content/45">
                用户控制台
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-base-content">
                {showAuth ? "连接 new-api 账户" : `你好，${user?.display_name || user?.username}`}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {user ? (
                <button
                  type="button"
                  className="btn btn-ghost rounded-full border border-base-300/70 bg-base-100/60 px-4 text-sm"
                  onClick={() => void logout()}
                >
                  退出登录
                </button>
              ) : null}
              <ThemeToggle />
            </div>
          </div>

          {authState === "booting" ? (
            <div className="soft-panel rounded-[28px] p-10">
              <div className="flex items-center gap-3 text-base-content/65">
                <span className="loading loading-spinner loading-md" />
                <span>正在验证登录态...</span>
              </div>
            </div>
          ) : showAuth ? (
            <ConsoleAuthCard />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
