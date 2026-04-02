"use client";

import { useEffect, useState } from "react";
import { LogDetailsDialog } from "@/components/console/log-details-dialog";
import { MetricTile, Panel, SpinnerBlock } from "@/components/console/console-ui";
import { useConsole } from "@/components/console/console-provider";
import { apiRequest } from "@/lib/console/api";
import {
  formatDateTime,
  formatDuration,
  formatNumber,
  formatQuota,
  getLogTypeLabel,
  getLogTypeTone,
} from "@/lib/console/format";
import type { LogRecord, LogStats, PageData } from "@/lib/console/types";

type FilterState = {
  type: number;
  tokenName: string;
  modelName: string;
  group: string;
  requestId: string;
  start: string;
  end: string;
};

function toDateTimeInput(date: Date) {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

async function requestLogs(
  apiBaseUrl: string,
  session: NonNullable<ReturnType<typeof useConsole>["session"]>,
  filters: FilterState,
  page: number,
  pageSize: number,
) {
  const startTimestamp = Math.floor(new Date(filters.start).getTime() / 1000);
  const endTimestamp = Math.floor(new Date(filters.end).getTime() / 1000);
  const query = new URLSearchParams({
    type: String(filters.type),
    token_name: filters.tokenName,
    model_name: filters.modelName,
    group: filters.group,
    request_id: filters.requestId,
    start_timestamp: String(startTimestamp),
    end_timestamp: String(endTimestamp),
    p: String(page),
    size: String(pageSize),
  });

  const [logsResponse, statsResponse] = await Promise.all([
    apiRequest<PageData<LogRecord>>(`/api/log/self?${query.toString()}`, {
      session,
      baseUrl: apiBaseUrl,
    }),
    apiRequest<LogStats>(
      `/api/log/self/stat?type=${filters.type}&token_name=${encodeURIComponent(filters.tokenName)}&model_name=${encodeURIComponent(filters.modelName)}&group=${encodeURIComponent(filters.group)}&start_timestamp=${startTimestamp}&end_timestamp=${endTimestamp}`,
      {
        session,
        baseUrl: apiBaseUrl,
      },
    ),
  ]);

  if (!logsResponse.success) {
    throw new Error(logsResponse.message || "获取日志失败");
  }
  if (!statsResponse.success) {
    throw new Error(statsResponse.message || "获取统计失败");
  }

  return {
    logs: logsResponse.data.items || [],
    total: logsResponse.data.total || 0,
    page: logsResponse.data.page || page,
    stats: statsResponse.data,
  };
}

export function LogsPage() {
  const { apiBaseUrl, session, status } = useConsole();
  const now = new Date();
  const [filters, setFilters] = useState<FilterState>({
    type: 0,
    tokenName: "",
    modelName: "",
    group: "",
    requestId: "",
    start: toDateTimeInput(new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)),
    end: toDateTimeInput(now),
  });
  const [logs, setLogs] = useState<LogRecord[]>([]);
  const [stats, setStats] = useState<LogStats>({
    quota: 0,
    rpm: 0,
    tpm: 0,
  });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [total, setTotal] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const [selectedLog, setSelectedLog] = useState<LogRecord | null>(null);
  const [draftFilters, setDraftFilters] = useState(filters);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!session) {
      return;
    }

    let active = true;

    void requestLogs(apiBaseUrl, session, filters, page, pageSize)
      .then((data) => {
        if (!active) {
          return;
        }
        setLogs(data.logs);
        setTotal(data.total);
        setPage(data.page);
        setStats(data.stats);
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setMessage(error instanceof Error ? error.message : "获取日志失败");
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [apiBaseUrl, filters, page, pageSize, reloadTick, session]);

  if (loading && logs.length === 0) {
    return <SpinnerBlock label="正在加载消耗日志..." />;
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-6">
      {message ? (
        <div className="rounded-[24px] border border-error/25 bg-error/10 px-5 py-4 text-sm text-error-content">
          {message}
        </div>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-3">
        <MetricTile label="区间消耗" value={formatQuota(stats.quota, status)} />
        <MetricTile label="RPM" value={formatNumber(stats.rpm || 0)} />
        <MetricTile label="TPM" value={formatNumber(stats.tpm || 0)} />
      </section>

      <Panel
        title="日志筛选"
        description="直接对接 `/api/log/self` 与 `/api/log/self/stat`，支持模型、令牌、请求 ID 和时间范围筛选。"
      >
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <select
            className="select select-bordered rounded-2xl"
            value={draftFilters.type}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                type: Number(event.target.value),
              }))
            }
          >
            <option value={0}>全部类型</option>
            <option value={1}>充值</option>
            <option value={2}>消耗</option>
            <option value={5}>错误</option>
            <option value={6}>退款</option>
          </select>
          <input
            className="input input-bordered rounded-2xl"
            placeholder="Token 名称"
            value={draftFilters.tokenName}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                tokenName: event.target.value,
              }))
            }
          />
          <input
            className="input input-bordered rounded-2xl"
            placeholder="模型名称"
            value={draftFilters.modelName}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                modelName: event.target.value,
              }))
            }
          />
          <input
            className="input input-bordered rounded-2xl"
            placeholder="分组"
            value={draftFilters.group}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                group: event.target.value,
              }))
            }
          />
          <input
            className="input input-bordered rounded-2xl"
            placeholder="请求 ID"
            value={draftFilters.requestId}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                requestId: event.target.value,
              }))
            }
          />
          <button
            type="button"
            className="btn rounded-2xl"
            onClick={() => {
              setLoading(true);
              setMessage(null);
              setFilters(draftFilters);
              setPage(1);
              setReloadTick((current) => current + 1);
            }}
          >
            查询日志
          </button>
          <input
            type="datetime-local"
            className="input input-bordered rounded-2xl"
            value={draftFilters.start}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                start: event.target.value,
              }))
            }
          />
          <input
            type="datetime-local"
            className="input input-bordered rounded-2xl"
            value={draftFilters.end}
            onChange={(event) =>
              setDraftFilters((current) => ({
                ...current,
                end: event.target.value,
              }))
            }
          />
        </div>
      </Panel>

      <Panel title="消耗日志" description={`共 ${total} 条，当前第 ${page} 页。`}>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>时间</th>
                <th>类型</th>
                <th>令牌</th>
                <th>模型</th>
                <th>Prompt</th>
                <th>Completion</th>
                <th>消耗</th>
                <th>耗时</th>
                <th>请求 ID</th>
                <th className="text-right">操作</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={`${log.id}-${log.created_at}`}>
                  <td className="text-sm text-base-content/65">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td>
                    <span className={`badge ${getLogTypeTone(log.type)}`}>
                      {getLogTypeLabel(log.type)}
                    </span>
                  </td>
                  <td>{log.token_name || "-"}</td>
                  <td>{log.model_name || "-"}</td>
                  <td>{formatNumber(log.prompt_tokens)}</td>
                  <td>{formatNumber(log.completion_tokens)}</td>
                  <td>{formatQuota(log.quota, status)}</td>
                  <td>{formatDuration(log.use_time)}</td>
                  <td className="max-w-48 truncate font-mono text-xs">
                    {log.request_id || "-"}
                  </td>
                  <td>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        className="btn btn-xs rounded-full"
                        onClick={() => setSelectedLog(log)}
                      >
                        明细
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-sm text-base-content/50">
                    当前筛选条件下没有日志。
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-base-content/55">
            第 {page} / {totalPages} 页
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className="btn btn-sm rounded-full"
              disabled={page <= 1}
              onClick={() => {
                setLoading(true);
                setMessage(null);
                setPage((current) => current - 1);
              }}
            >
              上一页
            </button>
            <button
              type="button"
              className="btn btn-sm rounded-full"
              disabled={page >= totalPages}
              onClick={() => {
                setLoading(true);
                setMessage(null);
                setPage((current) => current + 1);
              }}
            >
              下一页
            </button>
          </div>
        </div>
      </Panel>

      <LogDetailsDialog log={selectedLog} onClose={() => setSelectedLog(null)} status={status} />
    </div>
  );
}
