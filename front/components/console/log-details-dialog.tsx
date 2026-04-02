"use client";

import { OverlayModal } from "@/components/console/console-ui";
import {
  formatDateTime,
  formatDuration,
  formatNumber,
  formatQuota,
  getLogTypeLabel,
  parseLogOther,
} from "@/lib/console/format";
import type { LogRecord, StatusData } from "@/lib/console/types";

export function LogDetailsDialog({
  log,
  onClose,
  status,
}: {
  log: LogRecord | null;
  onClose: () => void;
  status: StatusData | null;
}) {
  if (!log) {
    return null;
  }

  const other = parseLogOther(log.other);

  return (
    <OverlayModal open={Boolean(log)} onClose={onClose} title="日志明细">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[22px] border border-base-300/60 bg-base-100/45 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-base-content/45">
            基本信息
          </p>
          <div className="mt-3 space-y-2 text-sm">
            <p>时间：{formatDateTime(log.created_at)}</p>
            <p>类型：{getLogTypeLabel(log.type)}</p>
            <p>令牌：{log.token_name || "-"}</p>
            <p>模型：{log.model_name || "-"}</p>
            <p>分组：{log.group || "-"}</p>
            <p>请求 ID：{log.request_id || "-"}</p>
            <p>耗时：{formatDuration(log.use_time)}</p>
            <p>消耗：{formatQuota(log.quota, status)}</p>
            <p>
              Tokens：{formatNumber(log.prompt_tokens)} / {formatNumber(log.completion_tokens)}
            </p>
          </div>
        </div>

        <div className="rounded-[22px] border border-base-300/60 bg-base-100/45 p-4">
          <p className="text-xs uppercase tracking-[0.24em] text-base-content/45">
            原始内容
          </p>
          <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-all rounded-[18px] bg-neutral/90 p-4 text-xs text-neutral-content">
            {log.content || "-"}
          </pre>
        </div>
      </div>

      <div className="mt-4 rounded-[22px] border border-base-300/60 bg-base-100/45 p-4">
        <p className="text-xs uppercase tracking-[0.24em] text-base-content/45">
          other 字段
        </p>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap break-all rounded-[18px] bg-neutral/90 p-4 text-xs text-neutral-content">
          {JSON.stringify(other, null, 2)}
        </pre>
      </div>
    </OverlayModal>
  );
}
