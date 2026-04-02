"use client";

import { useEffect, useState, useTransition } from "react";
import { Panel, SpinnerBlock } from "@/components/console/console-ui";
import { useConsole } from "@/components/console/console-provider";
import { TokenFormDialog } from "@/components/console/token-form-dialog";
import { apiRequest } from "@/lib/console/api";
import {
  formatDateTime,
  formatQuota,
  getTokenStatusLabel,
  getTokenStatusTone,
} from "@/lib/console/format";
import type {
  GroupMap,
  PageData,
  TokenFormValues,
  TokenRecord,
} from "@/lib/console/types";

type ApiKeysState = {
  loading: boolean;
  items: TokenRecord[];
  total: number;
  page: number;
  pageSize: number;
  models: string[];
  groups: GroupMap;
  error: string | null;
};

async function requestMeta(
  apiBaseUrl: string,
  session: NonNullable<ReturnType<typeof useConsole>["session"]>,
) {
  const [modelsResponse, groupsResponse] = await Promise.all([
    apiRequest<string[]>("/api/user/models", {
      session,
      baseUrl: apiBaseUrl,
    }),
    apiRequest<GroupMap>("/api/user/self/groups", {
      session,
      baseUrl: apiBaseUrl,
    }),
  ]);

  if (!modelsResponse.success) {
    throw new Error(modelsResponse.message || "获取模型列表失败");
  }
  if (!groupsResponse.success) {
    throw new Error(groupsResponse.message || "获取分组失败");
  }

  return {
    models: modelsResponse.data || [],
    groups: groupsResponse.data || {},
  };
}

async function requestTokens(
  apiBaseUrl: string,
  session: NonNullable<ReturnType<typeof useConsole>["session"]>,
  options: {
    page: number;
    pageSize: number;
    keyword: string;
    tokenKeyword: string;
  },
) {
  const path =
    options.keyword.trim() || options.tokenKeyword.trim()
      ? `/api/token/search?keyword=${encodeURIComponent(options.keyword.trim())}&token=${encodeURIComponent(options.tokenKeyword.trim())}&p=${options.page}&size=${options.pageSize}`
      : `/api/token/?p=${options.page}&size=${options.pageSize}`;

  const response = await apiRequest<PageData<TokenRecord>>(path, {
    session,
    baseUrl: apiBaseUrl,
  });

  if (!response.success) {
    throw new Error(response.message || "获取令牌列表失败");
  }

  return response.data;
}

export function ApiKeysPage() {
  const { apiBaseUrl, session, status } = useConsole();
  const [state, setState] = useState<ApiKeysState>({
    loading: true,
    items: [],
    total: 0,
    page: 1,
    pageSize: 10,
    models: [],
    groups: {},
    error: null,
  });
  const [keyword, setKeyword] = useState("");
  const [tokenKeyword, setTokenKeyword] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingToken, setEditingToken] = useState<TokenRecord | null>(null);
  const [submitting, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [revealedKeys, setRevealedKeys] = useState<Record<number, string>>({});
  const [searchKeyword, setSearchKeyword] = useState("");
  const [searchTokenKeyword, setSearchTokenKeyword] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!session) {
      return;
    }

    let active = true;

    void requestMeta(apiBaseUrl, session)
      .then((data) => {
        if (!active) {
          return;
        }

        setState((current) => ({
          ...current,
          models: data.models,
          groups: data.groups,
        }));
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setState((current) => ({
          ...current,
          error: error instanceof Error ? error.message : "获取元数据失败",
        }));
      });

    return () => {
      active = false;
    };
  }, [apiBaseUrl, session]);

  useEffect(() => {
    if (!session) {
      return;
    }

    let active = true;
    setState((current) => ({ ...current, loading: true, error: null }));

    void requestTokens(apiBaseUrl, session, {
      page: state.page,
      pageSize: state.pageSize,
      keyword: searchKeyword,
      tokenKeyword: searchTokenKeyword,
    })
      .then((data) => {
        if (!active) {
          return;
        }

        setState((current) => ({
          ...current,
          loading: false,
          items: data.items || [],
          total: data.total || 0,
          page: data.page || current.page,
          pageSize: data.page_size || current.pageSize,
        }));
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setState((current) => ({
          ...current,
          loading: false,
          error: error instanceof Error ? error.message : "获取令牌失败",
        }));
      });

    return () => {
      active = false;
    };
  }, [
    apiBaseUrl,
    reloadTick,
    searchKeyword,
    searchTokenKeyword,
    session,
    state.page,
    state.pageSize,
  ]);

  async function handleCopy(id: number) {
    try {
      const response = await apiRequest<{ key: string }>(`/api/token/${id}/key`, {
        method: "POST",
        session,
        baseUrl: apiBaseUrl,
      });

      if (!response.success) {
        throw new Error(response.message || "获取密钥失败");
      }

      await navigator.clipboard.writeText(`sk-${response.data.key}`);
      setMessage("API Key 已复制到剪贴板");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "复制失败");
    }
  }

  async function handleReveal(id: number) {
    try {
      const response = await apiRequest<{ key: string }>(`/api/token/${id}/key`, {
        method: "POST",
        session,
        baseUrl: apiBaseUrl,
      });

      if (!response.success) {
        throw new Error(response.message || "获取密钥失败");
      }

      setRevealedKeys((current) => ({ ...current, [id]: `sk-${response.data.key}` }));
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "查看密钥失败");
    }
  }

  function handleSave(values: TokenFormValues) {
    startTransition(async () => {
      try {
        const body = {
          ...values,
          model_limits: values.model_limits
            .split(/[\n,]/)
            .map((item) => item.trim())
            .filter(Boolean)
            .join(","),
          allow_ips: values.allow_ips.trim(),
        };

        const response = editingToken
          ? await apiRequest<TokenRecord>("/api/token/", {
              method: "PUT",
              body: { ...body, id: editingToken.id },
              session,
              baseUrl: apiBaseUrl,
            })
          : await apiRequest<null>("/api/token/", {
              method: "POST",
              body,
              session,
              baseUrl: apiBaseUrl,
            });

        if (!response.success) {
          throw new Error(response.message || "保存失败");
        }

        setDialogOpen(false);
        setEditingToken(null);
        setMessage(editingToken ? "API Key 已更新" : "API Key 已创建");
        setReloadTick((current) => current + 1);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "保存失败");
      }
    });
  }

  function handleToggleStatus(token: TokenRecord, enabled: boolean) {
    startTransition(async () => {
      try {
        const response = await apiRequest<TokenRecord>("/api/token/?status_only=true", {
          method: "PUT",
          body: { id: token.id, status: enabled ? 1 : 2 },
          session,
          baseUrl: apiBaseUrl,
        });

        if (!response.success) {
          throw new Error(response.message || "更新状态失败");
        }

        setMessage(`已${enabled ? "启用" : "停用"} ${token.name}`);
        setReloadTick((current) => current + 1);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "更新状态失败");
      }
    });
  }

  function handleDelete(id: number) {
    startTransition(async () => {
      try {
        const response = await apiRequest<null>(`/api/token/${id}`, {
          method: "DELETE",
          session,
          baseUrl: apiBaseUrl,
        });

        if (!response.success) {
          throw new Error(response.message || "删除失败");
        }

        setMessage("API Key 已删除");
        setReloadTick((current) => current + 1);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : "删除失败");
      }
    });
  }

  async function handleEdit(tokenId: number) {
    try {
      const response = await apiRequest<TokenRecord>(`/api/token/${tokenId}`, {
        session,
        baseUrl: apiBaseUrl,
      });

      if (!response.success) {
        throw new Error(response.message || "读取令牌详情失败");
      }

      setEditingToken(response.data);
      setDialogOpen(true);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "读取令牌详情失败");
    }
  }

  if (state.loading && state.items.length === 0) {
    return <SpinnerBlock label="正在加载 API Key 面板..." />;
  }

  const totalPages = Math.max(1, Math.ceil(state.total / state.pageSize));

  return (
    <div className="space-y-6">
      {state.error ? (
        <div className="rounded-[24px] border border-error/25 bg-error/10 px-5 py-4 text-sm text-error-content">
          {state.error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-[24px] border border-info/25 bg-info/10 px-5 py-4 text-sm text-info-content">
          {message}
        </div>
      ) : null}

      <Panel
        title="API Key 面板"
        description="对齐 new-api 的 `/api/token` 系列接口，支持搜索、创建、启停、复制与删除。"
        action={
          <button
            type="button"
            className="btn btn-primary rounded-full"
            onClick={() => {
              setEditingToken(null);
              setDialogOpen(true);
            }}
          >
            新建 API Key
          </button>
        }
      >
        <div className="grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
          <input
            className="input input-bordered rounded-2xl"
            placeholder="按名称搜索"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
          <input
            className="input input-bordered rounded-2xl"
            placeholder="按 Token 片段搜索"
            value={tokenKeyword}
            onChange={(event) => setTokenKeyword(event.target.value)}
          />
          <button
            type="button"
            className="btn rounded-2xl"
            onClick={() => {
              setSearchKeyword(keyword);
              setSearchTokenKeyword(tokenKeyword);
              setState((current) => ({ ...current, page: 1 }));
              setReloadTick((current) => current + 1);
            }}
          >
            查询
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>名称</th>
                <th>密钥</th>
                <th>状态</th>
                <th>剩余额度</th>
                <th>分组</th>
                <th>过期时间</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {state.items.map((token) => (
                <tr key={token.id}>
                  <td>
                    <div>
                      <p className="font-semibold">{token.name}</p>
                      <p className="text-xs text-base-content/50">
                        创建于 {formatDateTime(token.created_time)}
                      </p>
                    </div>
                  </td>
                  <td className="max-w-56">
                    <p className="truncate font-mono text-xs">
                      {revealedKeys[token.id] || token.key}
                    </p>
                  </td>
                  <td>
                    <span className={`badge ${getTokenStatusTone(token.status)}`}>
                      {getTokenStatusLabel(token.status)}
                    </span>
                  </td>
                  <td>
                    {token.unlimited_quota ? "无限" : formatQuota(token.remain_quota, status)}
                  </td>
                  <td>{token.group || "默认"}</td>
                  <td>{token.expired_time === -1 ? "永不过期" : formatDateTime(token.expired_time)}</td>
                  <td>
                    <div className="flex flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        className="btn btn-xs rounded-full"
                        onClick={() => void handleCopy(token.id)}
                      >
                        复制
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs rounded-full"
                        onClick={() => void handleReveal(token.id)}
                      >
                        显示
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs rounded-full"
                        onClick={() => void handleEdit(token.id)}
                      >
                        编辑
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs rounded-full"
                        onClick={() => handleToggleStatus(token, token.status !== 1)}
                      >
                        {token.status === 1 ? "停用" : "启用"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs rounded-full btn-error"
                        onClick={() => handleDelete(token.id)}
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {state.items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-sm text-base-content/50">
                    暂无 API Key。
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-base-content/55">
            第 {state.page} / {totalPages} 页，共 {state.total} 条
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-sm rounded-full"
              disabled={state.page <= 1}
              onClick={() =>
                setState((current) => ({ ...current, page: current.page - 1 }))
              }
            >
              上一页
            </button>
            <button
              type="button"
              className="btn btn-sm rounded-full"
              disabled={state.page >= totalPages}
              onClick={() =>
                setState((current) => ({ ...current, page: current.page + 1 }))
              }
            >
              下一页
            </button>
          </div>
        </div>
      </Panel>

      <TokenFormDialog
        key={`${editingToken?.id ?? "new"}-${dialogOpen ? "open" : "closed"}`}
        open={dialogOpen}
        token={editingToken}
        models={state.models}
        groups={state.groups}
        status={status}
        submitting={submitting}
        onClose={() => {
          setDialogOpen(false);
          setEditingToken(null);
        }}
        onSubmit={handleSave}
      />
    </div>
  );
}
