"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest, resolveApiBaseUrl } from "@/lib/console/api";
import { getCurrencyConfig } from "@/lib/console/format";
import {
  readStoredSession,
  readStoredStatus,
  writeStoredSession,
  writeStoredStatus,
} from "@/lib/console/storage";
import type {
  AuthState,
  ConsoleSession,
  LoginResponse,
  SelfUser,
  StatusData,
} from "@/lib/console/types";

type LoginPayload = {
  username: string;
  password: string;
  turnstileToken?: string;
};

type ConsoleContextValue = {
  apiBaseUrl: string;
  status: StatusData | null;
  user: SelfUser | null;
  session: ConsoleSession | null;
  authState: AuthState;
  loginPending2FA: boolean;
  authError: string | null;
  quotaConfig: ReturnType<typeof getCurrencyConfig>;
  login: (payload: LoginPayload) => Promise<{ requires2FA: boolean }>;
  verify2FA: (code: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshStatus: () => Promise<void>;
};

const ConsoleContext = createContext<ConsoleContextValue | null>(null);

async function requestStatus(apiBaseUrl: string) {
  const response = await apiRequest<StatusData>("/api/status", {
    baseUrl: apiBaseUrl,
  });

  if (!response.success) {
    throw new Error(response.message || "获取系统配置失败");
  }

  return response.data;
}

async function requestSelf(apiBaseUrl: string, currentSession: ConsoleSession) {
  const response = await apiRequest<SelfUser>("/api/user/self", {
    session: currentSession,
    baseUrl: apiBaseUrl,
  });

  if (!response.success) {
    throw new Error(response.message || "获取用户信息失败");
  }

  return response.data;
}

function normalizeSession(user: LoginResponse): ConsoleSession {
  return {
    id: user.id,
    username: user.username,
    display_name: user.display_name,
    role: user.role,
    status: user.status,
    group: user.group,
  };
}

export function ConsoleProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [status, setStatus] = useState<StatusData | null>(readStoredStatus);
  const [session, setSession] = useState<ConsoleSession | null>(readStoredSession);
  const [user, setUser] = useState<SelfUser | null>(null);
  const [authState, setAuthState] = useState<AuthState>("booting");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginPending2FA, setLoginPending2FA] = useState(false);

  const apiBaseUrl = resolveApiBaseUrl();

  useEffect(() => {
    void (async () => {
      try {
        const nextStatus = await requestStatus(apiBaseUrl);
        setStatus(nextStatus);
        writeStoredStatus(nextStatus);
      } catch {
        return;
      }
    })();
  }, [apiBaseUrl]);

  useEffect(() => {
    if (!session) {
      setUser(null);
      setAuthState("anonymous");
      return;
    }

    let active = true;
    setAuthState("booting");

    void (async () => {
      try {
        const profile = await requestSelf(apiBaseUrl, session);
        if (!active) {
          return;
        }
        setUser(profile);
        const nextSession = { ...session, ...normalizeSession(profile) };
        setSession(nextSession);
        writeStoredSession(nextSession);
        setAuthState("authenticated");
        setAuthError(null);
      } catch (error) {
        if (!active) {
          return;
        }
        setUser(null);
        setSession(null);
        writeStoredSession(null);
        setAuthState("anonymous");
        setAuthError(error instanceof Error ? error.message : "登录态失效");
      }
    })();

    return () => {
      active = false;
    };
  }, [apiBaseUrl, session]);

  const value = useMemo<ConsoleContextValue>(
    () => ({
      apiBaseUrl,
      status,
      user,
      session,
      authState,
      loginPending2FA,
      authError,
      quotaConfig: getCurrencyConfig(status),
      async login(payload) {
        const turnstileQuery = payload.turnstileToken
          ? `?turnstile=${encodeURIComponent(payload.turnstileToken)}`
          : "";
        const response = await apiRequest<
          LoginResponse & {
            require_2fa?: boolean;
          }
        >(`/api/user/login${turnstileQuery}`, {
          method: "POST",
          body: {
            username: payload.username,
            password: payload.password,
          },
          baseUrl: apiBaseUrl,
        });

        if (!response.success) {
          throw new Error(response.message || "登录失败");
        }

        if (response.data?.require_2fa) {
          setLoginPending2FA(true);
          return { requires2FA: true };
        }

        const nextSession = normalizeSession(response.data);
        setSession(nextSession);
        writeStoredSession(nextSession);
        setLoginPending2FA(false);
        setAuthError(null);
        const profile = await requestSelf(apiBaseUrl, nextSession);
        setUser(profile);
        setSession({ ...nextSession, ...normalizeSession(profile) });
        setAuthState("authenticated");
        return { requires2FA: false };
      },
      async verify2FA(code) {
        const response = await apiRequest<LoginResponse>("/api/user/login/2fa", {
          method: "POST",
          body: { code },
          baseUrl: apiBaseUrl,
        });

        if (!response.success) {
          throw new Error(response.message || "二次验证失败");
        }

        const nextSession = normalizeSession(response.data);
        setSession(nextSession);
        writeStoredSession(nextSession);
        setLoginPending2FA(false);
        setAuthError(null);
        const profile = await requestSelf(apiBaseUrl, nextSession);
        setUser(profile);
        setSession({ ...nextSession, ...normalizeSession(profile) });
        setAuthState("authenticated");
      },
      async logout() {
        try {
          await apiRequest<null>("/api/user/logout", {
            baseUrl: apiBaseUrl,
          });
        } finally {
          setUser(null);
          setSession(null);
          setLoginPending2FA(false);
          setAuthError(null);
          setAuthState("anonymous");
          writeStoredSession(null);
        }
      },
      async refreshUser() {
        if (!session) {
          return;
        }
        const profile = await requestSelf(apiBaseUrl, session);
        setUser(profile);
        const nextSession = { ...session, ...normalizeSession(profile) };
        setSession(nextSession);
        writeStoredSession(nextSession);
        setAuthState("authenticated");
      },
      async refreshStatus() {
        const nextStatus = await requestStatus(apiBaseUrl);
        setStatus(nextStatus);
        writeStoredStatus(nextStatus);
      },
    }),
    [
      apiBaseUrl,
      authError,
      authState,
      loginPending2FA,
      session,
      status,
      user,
    ],
  );

  return (
    <ConsoleContext.Provider value={value}>{children}</ConsoleContext.Provider>
  );
}

export function useConsole() {
  const context = useContext(ConsoleContext);
  if (!context) {
    throw new Error("useConsole 必须在 ConsoleProvider 内部使用");
  }
  return context;
}
