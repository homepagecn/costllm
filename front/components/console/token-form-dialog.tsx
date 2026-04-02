"use client";

import { useState } from "react";
import { OverlayModal } from "@/components/console/console-ui";
import { formatQuotaLabel } from "@/lib/console/format";
import type { GroupMap, StatusData, TokenFormValues, TokenRecord } from "@/lib/console/types";

type TokenFormDialogProps = {
  open: boolean;
  models: string[];
  groups: GroupMap;
  status: StatusData | null;
  token: TokenRecord | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: TokenFormValues) => void;
};

function toDateTimeLocal(timestamp: number) {
  if (timestamp === -1 || !timestamp) {
    return "";
  }
  const date = new Date(timestamp * 1000);
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 16);
}

function buildInitialValues(token: TokenRecord | null): TokenFormValues {
  return {
    name: token?.name || "",
    remain_quota: token?.remain_quota || 0,
    expired_time: token?.expired_time || -1,
    unlimited_quota: token?.unlimited_quota ?? true,
    group: token?.group || "",
    allow_ips: token?.allow_ips || "",
    model_limits_enabled: token?.model_limits_enabled ?? false,
    model_limits: token?.model_limits || "",
    cross_group_retry: token?.cross_group_retry ?? false,
  };
}

export function TokenFormDialog({
  open,
  groups,
  models,
  onClose,
  onSubmit,
  status,
  submitting,
  token,
}: TokenFormDialogProps) {
  const [values, setValues] = useState<TokenFormValues>(buildInitialValues(token));
  const [neverExpire, setNeverExpire] = useState(values.expired_time === -1);
  const [expiresAt, setExpiresAt] = useState(toDateTimeLocal(token?.expired_time || -1));

  function updateField<Key extends keyof TokenFormValues>(key: Key, value: TokenFormValues[Key]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit() {
    const nextExpired = neverExpire
      ? -1
      : expiresAt
        ? Math.ceil(new Date(expiresAt).getTime() / 1000)
        : -1;

    onSubmit({
      ...values,
      expired_time: nextExpired,
      model_limits_enabled: Boolean(values.model_limits.trim()),
    });
  }

  return (
    <OverlayModal
      open={open}
      onClose={onClose}
      title={token ? "编辑 API Key" : "创建 API Key"}
      footer={
        <div className="flex justify-end gap-3">
          <button type="button" className="btn rounded-2xl" onClick={onClose}>
            取消
          </button>
          <button
            type="button"
            className="btn btn-primary rounded-2xl"
            disabled={submitting || !values.name.trim()}
            onClick={handleSubmit}
          >
            {submitting ? "提交中..." : token ? "保存修改" : "创建令牌"}
          </button>
        </div>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <label className="form-control">
          <span className="mb-2 text-sm font-medium">名称</span>
          <input
            className="input input-bordered rounded-2xl"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            placeholder="例如：CI / Mobile / Demo"
          />
        </label>

        <label className="form-control">
          <span className="mb-2 text-sm font-medium">分组</span>
          <select
            className="select select-bordered rounded-2xl"
            value={values.group}
            onChange={(event) => updateField("group", event.target.value)}
          >
            <option value="">默认分组</option>
            {Object.entries(groups).map(([key, info]) => (
              <option key={key} value={key}>
                {key} · {info.desc}
              </option>
            ))}
          </select>
        </label>

        <label className="form-control">
          <span className="mb-2 text-sm font-medium">
            限制额度（{formatQuotaLabel(status)}）
          </span>
          <input
            type="number"
            min="0"
            className="input input-bordered rounded-2xl"
            disabled={values.unlimited_quota}
            value={values.remain_quota}
            onChange={(event) => updateField("remain_quota", Number(event.target.value))}
          />
        </label>

        <label className="label cursor-pointer rounded-[20px] border border-base-300/60 bg-base-100/45 px-4 py-3">
          <span className="text-sm font-medium">无限额度</span>
          <input
            type="checkbox"
            className="toggle toggle-primary"
            checked={values.unlimited_quota}
            onChange={(event) => updateField("unlimited_quota", event.target.checked)}
          />
        </label>

        <label className="label cursor-pointer rounded-[20px] border border-base-300/60 bg-base-100/45 px-4 py-3 lg:col-span-2">
          <span className="text-sm font-medium">永不过期</span>
          <input
            type="checkbox"
            className="toggle toggle-primary"
            checked={neverExpire}
            onChange={(event) => setNeverExpire(event.target.checked)}
          />
        </label>

        {!neverExpire ? (
          <label className="form-control lg:col-span-2">
            <span className="mb-2 text-sm font-medium">过期时间</span>
            <input
              type="datetime-local"
              className="input input-bordered rounded-2xl"
              value={expiresAt}
              onChange={(event) => setExpiresAt(event.target.value)}
            />
          </label>
        ) : null}

        <label className="form-control lg:col-span-2">
          <span className="mb-2 text-sm font-medium">模型限制</span>
          <textarea
            className="textarea textarea-bordered min-h-28 rounded-2xl"
            placeholder={`留空表示全部模型。\n可按逗号或换行填写，例如：gpt-4o, claude-3-7-sonnet`}
            value={values.model_limits}
            onChange={(event) => updateField("model_limits", event.target.value)}
          />
          <span className="mt-2 text-xs text-base-content/50">
            已知模型：{models.slice(0, 8).join("、")}
            {models.length > 8 ? "..." : ""}
          </span>
        </label>

        <label className="form-control lg:col-span-2">
          <span className="mb-2 text-sm font-medium">IP 白名单</span>
          <textarea
            className="textarea textarea-bordered min-h-28 rounded-2xl"
            placeholder="每行一个 IP 或 CIDR，留空表示不限"
            value={values.allow_ips}
            onChange={(event) => updateField("allow_ips", event.target.value)}
          />
        </label>

        {values.group === "auto" ? (
          <label className="label cursor-pointer rounded-[20px] border border-base-300/60 bg-base-100/45 px-4 py-3 lg:col-span-2">
            <span className="text-sm font-medium">自动跨分组重试</span>
            <input
              type="checkbox"
              className="toggle toggle-primary"
              checked={values.cross_group_retry}
              onChange={(event) => updateField("cross_group_retry", event.target.checked)}
            />
          </label>
        ) : null}
      </div>
    </OverlayModal>
  );
}
