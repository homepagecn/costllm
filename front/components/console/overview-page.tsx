"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Panel, MetricTile, MiniTrendChart, SpinnerBlock } from "@/components/console/console-ui";
import { useConsole } from "@/components/console/console-provider";
import { apiRequest } from "@/lib/console/api";
import {
  buildTrendSeries,
  formatDateShort,
  formatDateTime,
  formatNumber,
  formatQuota,
  getTokenStatusLabel,
  getTokenStatusTone,
} from "@/lib/console/format";
import type {
  LogRecord,
  PageData,
  QuotaDataPoint,
  TokenRecord,
} from "@/lib/console/types";

type OverviewState = {
  loading: boolean;
  tokensTotal: number;
  tokens: TokenRecord[];
  logs: LogRecord[];
  trend: QuotaDataPoint[];
  error: string | null;
};

const quickLinks = [
  {
    href: "/console/funds",
    title: "管理余额与充值",
    copy: "兑换码、在线充值、奖励额度划转和历史订单都集中在这里。",
  },
  {
    href: "/console/api-keys",
    title: "维护 API Key",
    copy: "按分组、额度、过期时间和 IP 规则管理用户令牌。",
  },
  {
    href: "/console/logs",
    title: "查看消耗日志",
    copy: "按模型、令牌、请求 ID 和时间区间定位消耗明细。",
  },
];

async function requestOverviewData(
  apiBaseUrl: string,
  session: NonNullable<ReturnType<typeof useConsole>["session"]>,
  options: {
    enableDataExport: boolean;
    defaultTime: string;
  },
) {
  const end = Math.floor(Date.now() / 1000);
  const start = end - 7 * 24 * 60 * 60;

  const [tokensResponse, logsResponse, trendResponse] = await Promise.all([
    apiRequest<PageData<TokenRecord>>("/api/token/?p=1&size=5", {
      session,
      baseUrl: apiBaseUrl,
    }),
    apiRequest<PageData<LogRecord>>(
      `/api/log/self?type=0&start_timestamp=${start}&end_timestamp=${end}&p=1&size=6`,
      {
        session,
        baseUrl: apiBaseUrl,
      },
    ),
    options.enableDataExport
      ? apiRequest<QuotaDataPoint[]>(
          `/api/data/self?start_timestamp=${start}&end_timestamp=${end}&default_time=${options.defaultTime}`,
          {
            session,
            baseUrl: apiBaseUrl,
          },
        )
      : Promise.resolve({
          success: true,
          message: "",
          data: [] as QuotaDataPoint[],
        }),
  ]);

  if (!tokensResponse.success) {
    throw new Error(tokensResponse.message || "获取令牌列表失败");
  }
  if (!logsResponse.success) {
    throw new Error(logsResponse.message || "获取日志失败");
  }
  if (!trendResponse.success) {
    throw new Error(trendResponse.message || "获取趋势失败");
  }

  return {
    tokensTotal: tokensResponse.data.total || 0,
    tokens: tokensResponse.data.items || [],
    logs: logsResponse.data.items || [],
    trend: trendResponse.data || [],
  };
}

export function OverviewPage() {
  const { apiBaseUrl, session, status, user } = useConsole();
  const [state, setState] = useState<OverviewState>({
    loading: true,
    tokensTotal: 0,
    tokens: [],
    logs: [],
    trend: [],
    error: null,
  });

  useEffect(() => {
    if (!session) {
      return;
    }

    let active = true;

    void requestOverviewData(apiBaseUrl, session, {
      enableDataExport: Boolean(status?.enable_data_export),
      defaultTime: status?.data_export_default_time || "day",
    })
      .then((data) => {
        if (!active) {
          return;
        }
        setState({
          loading: false,
          tokensTotal: data.tokensTotal,
          tokens: data.tokens,
          logs: data.logs,
          trend: data.trend,
          error: null,
        });
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setState((current) => ({
          ...current,
          loading: false,
          error: error instanceof Error ? error.message : "加载概览失败",
        }));
      });

    return () => {
      active = false;
    };
  }, [
    apiBaseUrl,
    session,
    status?.data_export_default_time,
    status?.enable_data_export,
  ]);

  if (state.loading) {
    return <SpinnerBlock label="正在加载控制台概览..." />;
  }

  const trendSeries = buildTrendSeries(state.trend);
  const serverOrigin =
    status?.server_address ||
    (typeof window !== "undefined" ? window.location.origin : "");

  return (
    <div className="space-y-6">
      {state.error ? (
        <div className="rounded-[24px] border border-error/25 bg-error/10 px-5 py-4 text-sm text-error-content">
          {state.error}
        </div>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-4">
        <MetricTile
          label="账户余额"
          value={formatQuota(user?.quota || 0, status)}
          hint={`当前展示单位：${status?.quota_display_type || "USD"}`}
        />
        <MetricTile
          label="累计消耗"
          value={formatQuota(user?.used_quota || 0, status)}
          hint="来自用户总账单统计"
        />
        <MetricTile
          label="请求总数"
          value={formatNumber(user?.request_count || 0)}
          hint="new-api 用户维度累计请求"
        />
        <MetricTile
          label="API Key 数量"
          value={formatNumber(state.tokensTotal)}
          hint="当前账号下的令牌总数"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
        <Panel
          title="近 7 天消耗趋势"
          description="基于 new-api 的 `quota_data` 聚合数据，按时间桶展示额度消耗和请求次数。"
        >
          {status?.enable_data_export ? (
            <>
              <MiniTrendChart values={trendSeries.map((item) => item.quota)} />
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {trendSeries.slice(-4).map((item) => (
                  <div
                    key={item.createdAt}
                    className="rounded-[22px] border border-base-300/60 bg-base-100/40 px-4 py-3"
                  >
                    <p className="text-xs uppercase tracking-[0.24em] text-base-content/45">
                      {formatDateShort(item.createdAt)}
                    </p>
                    <p className="mt-2 text-lg font-semibold">
                      {formatQuota(item.quota, status)}
                    </p>
                    <p className="mt-1 text-xs text-base-content/55">
                      {formatNumber(item.count)} 次请求 / {formatNumber(item.tokens)} tokens
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-[24px] border border-dashed border-base-300/70 bg-base-100/45 p-8 text-sm text-base-content/60">
              当前站点未开启数据导出，趋势图不可用。
            </div>
          )}
        </Panel>

        <Panel
          title="账户信息"
          description="这里展示当前登录用户与服务入口的关键信息。"
        >
          <div className="space-y-3">
            <div className="rounded-[22px] border border-base-300/60 bg-base-100/45 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-base-content/45">
                用户
              </p>
              <p className="mt-2 text-lg font-semibold">
                {user?.display_name || user?.username}
              </p>
              <p className="mt-1 text-sm text-base-content/60">
                ID {user?.id} · 分组 {user?.group || "-"}
              </p>
            </div>
            <div className="rounded-[22px] border border-base-300/60 bg-base-100/45 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-base-content/45">
                服务地址
              </p>
              <p className="mt-2 break-all font-mono text-sm">
                {serverOrigin}
              </p>
            </div>
            <div className="rounded-[22px] border border-base-300/60 bg-base-100/45 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-base-content/45">
                邀请信息
              </p>
              <p className="mt-2 text-sm text-base-content/70">
                邀请码 {user?.aff_code || "-"} · 邀请人数 {formatNumber(user?.aff_count || 0)}
              </p>
              <p className="mt-1 text-sm text-base-content/70">
                可转奖励 {formatQuota(user?.aff_quota || 0, status)}
              </p>
            </div>
          </div>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
        <Panel
          title="快捷入口"
          description="常用操作分成三个入口，减少页面切换成本。"
        >
          <div className="grid gap-3">
            {quickLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-[22px] border border-base-300/60 bg-base-100/45 px-4 py-4 transition hover:-translate-y-0.5 hover:bg-base-100/70"
              >
                <p className="font-semibold">{item.title}</p>
                <p className="mt-1 text-sm text-base-content/60">{item.copy}</p>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel
          title="最近的 API Key"
          description="按创建顺序展示最近 5 个令牌。"
          action={
            <Link href="/console/api-keys" className="btn btn-sm rounded-full">
              前往管理
            </Link>
          }
        >
          <div className="space-y-3">
            {state.tokens.map((token) => (
              <div
                key={token.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[22px] border border-base-300/60 bg-base-100/45 px-4 py-4"
              >
                <div>
                  <p className="font-semibold">{token.name}</p>
                  <p className="mt-1 font-mono text-sm text-base-content/60">
                    {token.key}
                  </p>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <span className={`badge ${getTokenStatusTone(token.status)}`}>
                    {getTokenStatusLabel(token.status)}
                  </span>
                  <span className="text-base-content/60">
                    余额 {token.unlimited_quota ? "无限" : formatQuota(token.remain_quota, status)}
                  </span>
                </div>
              </div>
            ))}
            {state.tokens.length === 0 ? (
              <p className="rounded-[22px] border border-dashed border-base-300/70 bg-base-100/45 px-4 py-6 text-center text-sm text-base-content/55">
                暂无令牌，去 API Key 面板创建第一个密钥。
              </p>
            ) : null}
          </div>
        </Panel>
      </div>

      <Panel
        title="最近消耗日志"
        description="从用户日志中截取最近 6 条记录，便于快速定位异常与高成本请求。"
        action={
          <Link href="/console/logs" className="btn btn-sm rounded-full">
            查看全部日志
          </Link>
        }
      >
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>时间</th>
                <th>令牌</th>
                <th>模型</th>
                <th>消耗</th>
                <th>请求 ID</th>
              </tr>
            </thead>
            <tbody>
              {state.logs.map((log) => (
                <tr key={`${log.id}-${log.created_at}`}>
                  <td className="text-sm text-base-content/65">
                    {formatDateTime(log.created_at)}
                  </td>
                  <td>{log.token_name || "-"}</td>
                  <td>{log.model_name || "-"}</td>
                  <td>{formatQuota(log.quota, status)}</td>
                  <td className="max-w-48 truncate font-mono text-xs">
                    {log.request_id || "-"}
                  </td>
                </tr>
              ))}
              {state.logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-sm text-base-content/50">
                    最近没有日志。
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
