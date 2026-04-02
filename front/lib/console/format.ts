import type {
  LogRecord,
  QuotaDisplayType,
  QuotaDataPoint,
  StatusData,
} from "@/lib/console/types";

export type CurrencyConfig = {
  type: QuotaDisplayType;
  symbol: string;
  rate: number;
  quotaPerUnit: number;
};

export function getCurrencyConfig(status: StatusData | null): CurrencyConfig {
  const type = status?.quota_display_type ?? "USD";
  const quotaPerUnit = Number(status?.quota_per_unit || 1) || 1;

  if (type === "CNY") {
    return {
      type,
      symbol: "¥",
      rate: Number(status?.usd_exchange_rate || 7) || 7,
      quotaPerUnit,
    };
  }

  if (type === "CUSTOM") {
    return {
      type,
      symbol: status?.custom_currency_symbol || "¤",
      rate: Number(status?.custom_currency_exchange_rate || 1) || 1,
      quotaPerUnit,
    };
  }

  if (type === "TOKENS") {
    return {
      type,
      symbol: "",
      rate: 1,
      quotaPerUnit,
    };
  }

  return {
    type: "USD",
    symbol: "$",
    rate: 1,
    quotaPerUnit,
  };
}

export function formatQuota(quota: number, status: StatusData | null) {
  const config = getCurrencyConfig(status);
  const value = Number(quota || 0);

  if (config.type === "TOKENS") {
    return new Intl.NumberFormat("zh-CN").format(value);
  }

  const converted = (value / config.quotaPerUnit) * config.rate;
  return `${config.symbol}${converted.toFixed(converted >= 100 ? 2 : 4)}`;
}

export function formatQuotaLabel(status: StatusData | null) {
  const config = getCurrencyConfig(status);

  if (config.type === "TOKENS") {
    return "Tokens";
  }

  if (config.type === "CNY") {
    return "人民币";
  }

  if (config.type === "CUSTOM") {
    return "自定义货币";
  }

  return "美元";
}

export function displayAmountToQuota(amount: number, status: StatusData | null) {
  const config = getCurrencyConfig(status);
  if (!Number.isFinite(amount) || amount <= 0) {
    return 0;
  }

  if (config.type === "TOKENS") {
    return Math.round(amount);
  }

  const usdAmount =
    config.type === "USD" ? amount : amount / (config.rate || 1);
  return Math.round(usdAmount * config.quotaPerUnit);
}

export function formatDateTime(timestamp: number | string | undefined) {
  const value = Number(timestamp || 0);
  if (!value) {
    return "-";
  }
  const date = new Date(value * 1000);
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatDateShort(timestamp: number | string | undefined) {
  const value = Number(timestamp || 0);
  if (!value) {
    return "-";
  }
  const date = new Date(value * 1000);
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat("zh-CN").format(Number(value || 0));
}

export function formatDuration(seconds: number) {
  const value = Number(seconds || 0);
  if (value < 1) {
    return "< 1s";
  }
  if (value < 60) {
    return `${value}s`;
  }
  const minutes = Math.floor(value / 60);
  const remain = value % 60;
  return `${minutes}m ${remain}s`;
}

export function parseLogOther(raw: LogRecord["other"]) {
  if (!raw) {
    return null;
  }

  if (typeof raw === "object") {
    return raw;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getLogTypeLabel(type: number) {
  switch (type) {
    case 1:
      return "充值";
    case 2:
      return "消耗";
    case 3:
      return "管理";
    case 4:
      return "系统";
    case 5:
      return "错误";
    case 6:
      return "退款";
    default:
      return "全部";
  }
}

export function getLogTypeTone(type: number) {
  switch (type) {
    case 1:
      return "badge-success";
    case 2:
      return "badge-info";
    case 5:
      return "badge-error";
    case 6:
      return "badge-warning";
    default:
      return "badge-ghost";
  }
}

export function getTokenStatusLabel(status: number) {
  switch (status) {
    case 1:
      return "启用";
    case 2:
      return "禁用";
    case 3:
      return "额度耗尽";
    case 4:
      return "已过期";
    default:
      return "未知";
  }
}

export function getTokenStatusTone(status: number) {
  switch (status) {
    case 1:
      return "badge-success";
    case 2:
      return "badge-warning";
    case 3:
    case 4:
      return "badge-error";
    default:
      return "badge-ghost";
  }
}

export function buildTrendSeries(points: QuotaDataPoint[]) {
  const grouped = new Map<
    number,
    {
      quota: number;
      count: number;
      tokens: number;
    }
  >();

  for (const point of points) {
    const bucket = grouped.get(point.created_at) ?? {
      quota: 0,
      count: 0,
      tokens: 0,
    };
    bucket.quota += point.quota;
    bucket.count += point.count;
    bucket.tokens += point.token_used;
    grouped.set(point.created_at, bucket);
  }

  return Array.from(grouped.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([createdAt, bucket]) => ({
      createdAt,
      ...bucket,
    }));
}
