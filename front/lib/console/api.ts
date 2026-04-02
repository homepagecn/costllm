import type { ApiEnvelope, ConsoleSession } from "@/lib/console/types";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  session?: ConsoleSession | null;
  baseUrl?: string;
};

function joinUrl(baseUrl: string, path: string) {
  if (!baseUrl) {
    return path;
  }

  const normalizedBase = baseUrl.endsWith("/")
    ? baseUrl.slice(0, -1)
    : baseUrl;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function resolveApiBaseUrl() {
  return process.env.NEXT_PUBLIC_NEW_API_BASE_URL?.trim() || "";
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
) {
  const { method = "GET", body, session, baseUrl = resolveApiBaseUrl() } =
    options;

  const headers = new Headers({
    Accept: "application/json",
    "Cache-Control": "no-store",
  });

  if (session?.id) {
    headers.set("New-API-User", String(session.id));
  }

  if (session?.accessToken) {
    headers.set("Authorization", session.accessToken);
  }

  const hasJsonBody = body !== undefined && !(body instanceof FormData);
  if (hasJsonBody) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(joinUrl(baseUrl, path), {
    method,
    credentials: "include",
    cache: "no-store",
    headers,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? ((await response.json()) as ApiEnvelope<T> | { message?: string })
    : { message: await response.text() };

  if (!response.ok && !("success" in data)) {
    throw new Error(data.message || `请求失败（${response.status}）`);
  }

  return data as ApiEnvelope<T>;
}
