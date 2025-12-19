export interface CreateCheckoutParams {
  amount: number;
  currency: string;
  orderId: string;
  userId: string;
  callbackUrl: string;
  metadata?: any;
}

export interface CheckoutResponse {
  success: boolean;
  checkoutUrl?: string;
  orderId: string;
  provider: string;
  error?: string;
}

export interface WebhookVerificationResult {
  success: boolean;
  orderId: string;
  paymentId: string;
  amount: number;
  status: string;
  error?: string;
}

export abstract class PaymentProvider {
  abstract name: string;
  abstract enabled: boolean;

  abstract createCheckout(params: CreateCheckoutParams): Promise<CheckoutResponse>;
  abstract verifyWebhook(payload: any, signature: string): Promise<WebhookVerificationResult>;
  abstract getPaymentStatus(orderId: string): Promise<any>;
}
