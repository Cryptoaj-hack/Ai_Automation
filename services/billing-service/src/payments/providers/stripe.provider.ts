import { Injectable } from '@nestjs/common';
import { PaymentProvider, CreateCheckoutParams, CheckoutResponse, WebhookVerificationResult } from '../payment-provider.interface';
import * as crypto from 'crypto';

@Injectable()
export class StripeProvider extends PaymentProvider {
  name = 'stripe';
  enabled = true;

  private apiKey: string;
  private webhookSecret: string;

  constructor() {
    super();
    this.apiKey = process.env.STRIPE_SECRET_KEY || '';
    this.webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  }

  async createCheckout(params: CreateCheckoutParams): Promise<CheckoutResponse> {
    try {
      const sessionData = new URLSearchParams({
        'payment_method_types[]': 'card',
        'line_items[0][price_data][currency]': params.currency.toLowerCase(),
        'line_items[0][price_data][product_data][name]': 'Wallet Top-up',
        'line_items[0][price_data][unit_amount]': String(Math.round(params.amount * 100)),
        'line_items[0][quantity]': '1',
        mode: 'payment',
        success_url: `${params.callbackUrl}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${params.callbackUrl}?cancelled=true`,
        'metadata[order_id]': params.orderId,
        'metadata[user_id]': params.userId
      });

      const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: sessionData.toString()
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Stripe session creation failed');
      }

      const session = await response.json();

      return {
        success: true,
        checkoutUrl: session.url,
        orderId: session.id,
        provider: this.name
      };
    } catch (error) {
      return {
        success: false,
        orderId: params.orderId,
        provider: this.name,
        error: error.message
      };
    }
  }

  async verifyWebhook(payload: any, signature: string): Promise<WebhookVerificationResult> {
    try {
      const event = JSON.parse(payload);

      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;

        return {
          success: true,
          orderId: session.metadata?.order_id || session.id,
          paymentId: session.payment_intent,
          amount: session.amount_total / 100,
          status: 'success'
        };
      }

      throw new Error('Unsupported event type');
    } catch (error) {
      return {
        success: false,
        orderId: '',
        paymentId: '',
        amount: 0,
        status: 'failed',
        error: error.message
      };
    }
  }

  async getPaymentStatus(orderId: string): Promise<any> {
    const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${orderId}`, {
      headers: {
        'Authorization': `Bearer ${this.apiKey}`
      }
    });

    return await response.json();
  }
}
