"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { MetricTile, Panel, SpinnerBlock } from "@/components/console/console-ui";
import { useConsole } from "@/components/console/console-provider";
import { apiRequest } from "@/lib/console/api";
import {
  displayAmountToQuota,
  formatDateTime,
  formatNumber,
  formatQuota,
} from "@/lib/console/format";
import type {
  CreemProduct,
  PageData,
  TopUpInfo,
  TopUpRecord,
} from "@/lib/console/types";

type FundsState = {
  loading: boolean;
  info: TopUpInfo | null;
  history: TopUpRecord[];
  historyTotal: number;
  error: string | null;
};

function parseCreemProducts(raw: string | undefined) {
  if (!raw) {
    return [] as CreemProduct[];
  }

  try {
    const parsed = JSON.parse(raw) as CreemProduct[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as CreemProduct[];
  }
}

function openPostForm(url: string, params: Record<string, string | number>) {
  const form = document.createElement("form");
  form.action = url;
  form.method = "POST";
  form.target = "_blank";

  Object.entries(params).forEach(([key, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = String(value);
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
  document.body.removeChild(form);
}

async function requestFundsData(
  apiBaseUrl: string,
  session: NonNullable<ReturnType<typeof useConsole>["session"]>,
) {
  const [infoResponse, historyResponse] = await Promise.all([
    apiRequest<TopUpInfo>("/api/user/topup/info", {
      session,
      baseUrl: apiBaseUrl,
    }),
    apiRequest<PageData<TopUpRecord>>("/api/user/topup/self?p=1&size=8", {
      session,
      baseUrl: apiBaseUrl,
    }),
  ]);

  if (!infoResponse.success) {
    throw new Error(infoResponse.message || "获取充值配置失败");
  }
  if (!historyResponse.success) {
    throw new Error(historyResponse.message || "获取充值历史失败");
  }

  return {
    info: infoResponse.data,
    history: historyResponse.data.items || [],
    historyTotal: historyResponse.data.total || 0,
  };
}

export function FundsPage() {
  const { apiBaseUrl, refreshUser, session, status, user } = useConsole();
  const [state, setState] = useState<FundsState>({
    loading: true,
    info: null,
    history: [],
    historyTotal: 0,
    error: null,
  });
  const [redeemCode, setRedeemCode] = useState("");
  const [transferAmount, setTransferAmount] = useState("");
  const [topupAmount, setTopupAmount] = useState("");
  const [selectedMethod, setSelectedMethod] = useState("");
  const [selectedWaffoMethod, setSelectedWaffoMethod] = useState("");
  const [previewAmount, setPreviewAmount] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!session) {
      return;
    }

    let active = true;
    setState((current) => ({ ...current, loading: true, error: null }));

    void requestFundsData(apiBaseUrl, session)
      .then((data) => {
        if (!active) {
          return;
        }

        setState({
          loading: false,
          info: data.info,
          history: data.history,
          historyTotal: data.historyTotal,
          error: null,
        });
        setSelectedMethod((current) => current || data.info.pay_methods?.[0]?.type || "");
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        setState((current) => ({
          ...current,
          loading: false,
          error: error instanceof Error ? error.message : "资金面板加载失败",
        }));
      });

    return () => {
      active = false;
    };
  }, [apiBaseUrl, reloadTick, session]);

  useEffect(() => {
    if (!session || !selectedMethod || !topupAmount.trim()) {
      setPreviewAmount(null);
      return;
    }

    if (selectedMethod === "waffo" || !Number(topupAmount)) {
      setPreviewAmount(null);
      return;
    }

    let cancelled = false;

    const endpoint =
      selectedMethod === "stripe" ? "/api/user/stripe/amount" : "/api/user/amount";

    void apiRequest<string>(endpoint, {
      method: "POST",
      body: { amount: Number(topupAmount) },
      session,
      baseUrl: apiBaseUrl,
    })
      .then((response) => {
        if (cancelled) {
          return;
        }
        if (response.message === "success") {
          setPreviewAmount(String(response.data));
          return;
        }
        setPreviewAmount(null);
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewAmount(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [apiBaseUrl, selectedMethod, session, topupAmount]);

  const creemProducts = useMemo(
    () => parseCreemProducts(state.info?.creem_products),
    [state.info?.creem_products],
  );

  if (state.loading) {
    return <SpinnerBlock label="正在加载资金面板..." />;
  }

  const topupValue = Number(topupAmount || 0);
  const presetOptions = state.info?.amount_options || [];

  function announce(nextMessage: string) {
    setMessage(nextMessage);
  }

  function reloadAfterMutation(successMessage: string) {
    announce(successMessage);
    setReloadTick((current) => current + 1);
    void refreshUser();
  }

  function handleRedeem() {
    startTransition(async () => {
      try {
        const response = await apiRequest<number>("/api/user/topup", {
          method: "POST",
          body: { key: redeemCode.trim() },
          session,
          baseUrl: apiBaseUrl,
        });

        if (!response.success) {
          throw new Error(response.message || "兑换失败");
        }

        setRedeemCode("");
        reloadAfterMutation(`兑换成功，到账 ${formatQuota(response.data, status)}`);
      } catch (error) {
        announce(error instanceof Error ? error.message : "兑换失败");
      }
    });
  }

  function handleTransfer() {
    startTransition(async () => {
      try {
        const quota = displayAmountToQuota(Number(transferAmount || 0), status);
        const response = await apiRequest<null>("/api/user/aff_transfer", {
          method: "POST",
          body: { quota },
          session,
          baseUrl: apiBaseUrl,
        });

        if (!response.success) {
          throw new Error(response.message || "划转失败");
        }

        setTransferAmount("");
        reloadAfterMutation("奖励额度已划转到账户余额");
      } catch (error) {
        announce(error instanceof Error ? error.message : "划转失败");
      }
    });
  }

  function handleTopup() {
    startTransition(async () => {
      try {
        if (!topupValue || !selectedMethod) {
          throw new Error("请选择支付方式并填写充值数量");
        }

        if (selectedMethod === "stripe") {
          const response = await apiRequest<{ pay_link: string }>("/api/user/stripe/pay", {
            method: "POST",
            body: { amount: topupValue, payment_method: "stripe" },
            session,
            baseUrl: apiBaseUrl,
          });

          if (response.message !== "success") {
            throw new Error(response.message || "拉起 Stripe 失败");
          }

          window.open(response.data.pay_link, "_blank", "noopener,noreferrer");
          announce("Stripe 支付页已在新窗口打开");
          return;
        }

        if (selectedMethod === "waffo") {
          const selectedIndex = state.info?.waffo_pay_methods?.findIndex(
            (method) => method.pay_method_name === selectedWaffoMethod,
          );
          const response = await apiRequest<{ payment_url: string }>("/api/user/waffo/pay", {
            method: "POST",
            body: {
              amount: topupValue,
              pay_method_index:
                typeof selectedIndex === "number" && selectedIndex >= 0
                  ? selectedIndex
                  : undefined,
            },
            session,
            baseUrl: apiBaseUrl,
          });

          if (response.message !== "success") {
            throw new Error(response.message || "拉起 Waffo 失败");
          }

          window.open(response.data.payment_url, "_blank", "noopener,noreferrer");
          announce("Waffo 支付页已在新窗口打开");
          return;
        }

        const response = await apiRequest<Record<string, string>>("/api/user/pay", {
          method: "POST",
          body: {
            amount: topupValue,
            payment_method: selectedMethod,
          },
          session,
          baseUrl: apiBaseUrl,
        });

        if (response.message !== "success") {
          throw new Error(response.message || "拉起支付失败");
        }

        const payResponse = response as typeof response & { url?: string };
        if (!payResponse.url) {
          throw new Error("支付响应缺少跳转地址");
        }

        openPostForm(payResponse.url, response.data);
        announce("支付请求已发起，请在新窗口完成支付");
      } catch (error) {
        announce(error instanceof Error ? error.message : "拉起支付失败");
      }
    });
  }

  function handleCreemCheckout(product: CreemProduct) {
    startTransition(async () => {
      try {
        const response = await apiRequest<{ checkout_url: string }>("/api/user/creem/pay", {
          method: "POST",
          body: { product_id: product.productId, payment_method: "creem" },
          session,
          baseUrl: apiBaseUrl,
        });

        if (response.message !== "success") {
          throw new Error(response.message || "拉起 Creem 失败");
        }

        window.open(response.data.checkout_url, "_blank", "noopener,noreferrer");
        announce(`Creem 产品「${product.name}」已打开结账页`);
      } catch (error) {
        announce(error instanceof Error ? error.message : "拉起 Creem 失败");
      }
    });
  }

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

      <section className="grid gap-4 lg:grid-cols-4">
        <MetricTile label="当前余额" value={formatQuota(user?.quota || 0, status)} />
        <MetricTile label="累计消耗" value={formatQuota(user?.used_quota || 0, status)} />
        <MetricTile
          label="奖励额度"
          value={formatQuota(user?.aff_quota || 0, status)}
          hint={`历史累计 ${formatQuota(user?.aff_history_quota || 0, status)}`}
        />
        <MetricTile
          label="充值订单数"
          value={formatNumber(state.historyTotal)}
          hint="最近支付订单总数"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
        <Panel title="兑换码" description="输入兑换码后，额度会直接增加到当前账户。">
          <div className="space-y-3">
            <input
              className="input input-bordered w-full rounded-2xl"
              placeholder="输入兑换码"
              value={redeemCode}
              onChange={(event) => setRedeemCode(event.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary rounded-2xl"
              disabled={isPending || !redeemCode.trim()}
              onClick={handleRedeem}
            >
              立即兑换
            </button>
          </div>
        </Panel>

        <Panel
          title="奖励额度划转"
          description="把邀请奖励或返佣额度转到主余额，便于直接消费。"
        >
          <div className="space-y-3">
            <input
              type="number"
              min="0"
              className="input input-bordered w-full rounded-2xl"
              placeholder={`输入要划转的${status?.quota_display_type === "TOKENS" ? " Tokens" : "金额"}`}
              value={transferAmount}
              onChange={(event) => setTransferAmount(event.target.value)}
            />
            <button
              type="button"
              className="btn btn-secondary rounded-2xl"
              disabled={isPending || Number(transferAmount || 0) <= 0}
              onClick={handleTransfer}
            >
              划转到余额
            </button>
          </div>
        </Panel>
      </div>

      <Panel
        title="在线充值"
        description="按 new-api 已配置的支付渠道动态展示可用能力。"
      >
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {presetOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`btn btn-sm rounded-full ${Number(topupAmount) === option ? "btn-primary" : "btn-ghost border border-base-300/70 bg-base-100/40"}`}
                  onClick={() => setTopupAmount(String(option))}
                >
                  {option}
                </button>
              ))}
            </div>

            <label className="form-control">
              <span className="mb-2 text-sm font-medium">充值数量</span>
              <input
                type="number"
                min="0"
                className="input input-bordered w-full rounded-2xl"
                value={topupAmount}
                onChange={(event) => setTopupAmount(event.target.value)}
                placeholder="输入充值数量"
              />
            </label>

            <div>
              <p className="mb-2 text-sm font-medium">支付方式</p>
              <div className="flex flex-wrap gap-2">
                {(state.info?.pay_methods || []).map((method) => (
                  <button
                    key={method.type}
                    type="button"
                    className={`btn btn-sm rounded-full ${selectedMethod === method.type ? "btn-primary" : "btn-ghost border border-base-300/70 bg-base-100/40"}`}
                    onClick={() => setSelectedMethod(method.type)}
                  >
                    {method.name}
                  </button>
                ))}
              </div>
            </div>

            {selectedMethod === "waffo" && state.info?.waffo_pay_methods?.length ? (
              <label className="form-control">
                <span className="mb-2 text-sm font-medium">Waffo 支付子方式</span>
                <select
                  className="select select-bordered rounded-2xl"
                  value={selectedWaffoMethod}
                  onChange={(event) => setSelectedWaffoMethod(event.target.value)}
                >
                  <option value="">自动选择</option>
                  {state.info.waffo_pay_methods.map((method) => (
                    <option key={`${method.pay_method_type}-${method.pay_method_name}`} value={method.pay_method_name}>
                      {method.display_name || method.pay_method_name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                className="btn btn-primary rounded-2xl"
                disabled={isPending || !selectedMethod || topupValue <= 0}
                onClick={handleTopup}
              >
                发起充值
              </button>
              {status?.top_up_link ? (
                <a
                  className="btn btn-ghost rounded-2xl border border-base-300/70 bg-base-100/40"
                  href={status.top_up_link}
                  target="_blank"
                  rel="noreferrer"
                >
                  打开外部充值页
                </a>
              ) : null}
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-[24px] border border-base-300/60 bg-base-100/45 p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-base-content/45">
                支付预估
              </p>
              <p className="mt-3 text-3xl font-semibold">
                {previewAmount ? previewAmount : "--"}
              </p>
              <p className="mt-2 text-sm text-base-content/60">
                Stripe 和标准在线充值会调用后端金额预估接口；Waffo 以拉起时的实际支付页为准。
              </p>
            </div>
            <div className="rounded-[24px] border border-base-300/60 bg-base-100/45 p-5 text-sm text-base-content/60">
              最小充值：普通 {state.info?.min_topup || 0} / Stripe{" "}
              {state.info?.stripe_min_topup || 0} / Waffo {state.info?.waffo_min_topup || 0}
            </div>
          </div>
        </div>
      </Panel>

      {creemProducts.length > 0 ? (
        <Panel
          title="Creem 产品"
          description="如果后台配置了 Creem 产品，这里会直接展示预设套餐。"
        >
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {creemProducts.map((product) => (
              <div
                key={product.productId}
                className="rounded-[24px] border border-base-300/60 bg-base-100/45 p-5"
              >
                <p className="text-lg font-semibold">{product.name}</p>
                <p className="mt-2 text-sm text-base-content/60">
                  {product.quota} 配额 / {product.currency} {product.price}
                </p>
                <button
                  type="button"
                  className="btn btn-secondary mt-4 rounded-2xl"
                  disabled={isPending}
                  onClick={() => handleCreemCheckout(product)}
                >
                  使用 Creem 购买
                </button>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      <Panel
        title="最近充值记录"
        description="默认展示最近 8 条订单，方便核对支付状态。"
      >
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>订单号</th>
                <th>支付方式</th>
                <th>充值数量</th>
                <th>支付金额</th>
                <th>状态</th>
                <th>创建时间</th>
              </tr>
            </thead>
            <tbody>
              {state.history.map((item) => (
                <tr key={item.trade_no}>
                  <td className="font-mono text-xs">{item.trade_no}</td>
                  <td>{item.payment_method}</td>
                  <td>{formatNumber(item.amount)}</td>
                  <td>{item.money}</td>
                  <td>
                    <span className="badge badge-ghost">{item.status}</span>
                  </td>
                  <td>{formatDateTime(item.create_time)}</td>
                </tr>
              ))}
              {state.history.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-base-content/50">
                    暂无充值记录。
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
