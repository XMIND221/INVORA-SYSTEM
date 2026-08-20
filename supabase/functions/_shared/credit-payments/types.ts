export type CreditPaymentStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'cancelled'
  | 'expired';

export type PayTechIpnPayload = {
  type_event?: string;
  ref_command?: string;
  item_name?: string;
  item_price?: number | string;
  final_item_price?: number | string;
  token?: string;
  hmac_compute?: string;
  api_key_sha256?: string;
  api_secret_sha256?: string;
  custom_field?: string;
  payment_method?: string;
  client_phone?: string;
};

export type CreditCheckoutSession = {
  checkoutUrl: string;
  providerToken: string;
  refCommand: string;
};

export type PaymentProviderConfig = {
  apiKey: string;
  apiSecret: string;
  env: 'test' | 'prod';
  baseUrl: string;
  webhookUrl: string;
  successUrl: string;
  cancelUrl: string;
};
