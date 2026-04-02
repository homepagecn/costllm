export type ApiEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
};

export type PageData<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
};

export type AuthState = "booting" | "anonymous" | "authenticated";

export type QuotaDisplayType = "USD" | "CNY" | "TOKENS" | "CUSTOM";

export type StatusData = {
  system_name?: string;
  logo?: string;
  server_address?: string;
  quota_per_unit?: number;
  quota_display_type?: QuotaDisplayType;
  custom_currency_symbol?: string;
  custom_currency_exchange_rate?: number;
  usd_exchange_rate?: number;
  price?: number;
  stripe_unit_price?: number;
  top_up_link?: string;
  enable_data_export?: boolean;
  data_export_default_time?: string;
  default_use_auto_group?: boolean;
  turnstile_check?: boolean;
  turnstile_site_key?: string;
};

export type LoginResponse = {
  id: number;
  username: string;
  display_name?: string;
  role: number;
  status: number;
  group: string;
};

export type SelfUser = LoginResponse & {
  email?: string;
  quota: number;
  used_quota: number;
  request_count: number;
  aff_code?: string;
  aff_count: number;
  aff_quota: number;
  aff_history_quota: number;
  inviter_id?: number;
  stripe_customer?: string;
};

export type ConsoleSession = LoginResponse & {
  accessToken?: string;
};

export type GroupMap = Record<
  string,
  {
    ratio: number | string;
    desc: string;
  }
>;

export type TokenRecord = {
  id: number;
  key: string;
  status: number;
  name: string;
  created_time: number;
  accessed_time: number;
  expired_time: number;
  remain_quota: number;
  unlimited_quota: boolean;
  model_limits_enabled: boolean;
  model_limits: string;
  allow_ips?: string | null;
  used_quota: number;
  group: string;
  cross_group_retry: boolean;
};

export type TokenFormValues = {
  name: string;
  remain_quota: number;
  expired_time: number;
  unlimited_quota: boolean;
  group: string;
  allow_ips: string;
  model_limits_enabled: boolean;
  model_limits: string;
  cross_group_retry: boolean;
};

export type QuotaDataPoint = {
  id?: number;
  user_id?: number;
  username?: string;
  model_name: string;
  created_at: number;
  token_used: number;
  count: number;
  quota: number;
};

export type LogRecord = {
  id: number;
  created_at: number;
  type: number;
  content: string;
  username?: string;
  token_name: string;
  model_name: string;
  quota: number;
  prompt_tokens: number;
  completion_tokens: number;
  use_time: number;
  is_stream: boolean;
  channel?: number;
  channel_name?: string;
  token_id?: number;
  group: string;
  ip?: string;
  request_id?: string;
  other?: string;
};

export type LogStats = {
  quota: number;
  rpm: number;
  tpm: number;
};

export type TopUpInfo = {
  enable_online_topup: boolean;
  enable_stripe_topup: boolean;
  enable_creem_topup: boolean;
  enable_waffo_topup: boolean;
  pay_methods: Array<{
    name: string;
    type: string;
    color?: string;
    min_topup?: string;
  }>;
  waffo_pay_methods?: Array<{
    pay_method_name: string;
    pay_method_type: string;
    display_name?: string;
  }>;
  creem_products?: string;
  min_topup: number;
  stripe_min_topup: number;
  waffo_min_topup: number;
  amount_options?: number[];
  discount?: Record<string, number>;
};

export type TopUpRecord = {
  id: number;
  amount: number;
  money: number;
  trade_no: string;
  payment_method: string;
  create_time: number;
  complete_time: number;
  status: string;
};

export type CreemProduct = {
  productId: string;
  name: string;
  price: number;
  currency: string;
  quota: number;
};
