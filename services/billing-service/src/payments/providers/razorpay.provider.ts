import { Injectable } from '@nestjs/common';
import { PaymentProvider, CreateCheckoutParams, CheckoutResponse, WebhookVerificationResult } from '../payment-provider.interface';
import * as crypto from 'crypto';

@Injectable()
export class RazorpayProvider extends PaymentProvider {
  name = 'razorpay';
  enabled = true;

  private apiKey: string;
  private apiSecret: string;
  private webhookSecret: string;

  constructor() {
    super();
    this.apiKey = process.env.RAZORPAY_KEY_ID || '';
    this.apiSecret = process.env.RAZORPAY_KEY_SECRET || '';
    this.webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
  }

  async createCheckout(params: CreateCheckoutParams): Promise<CheckoutResponse> {
    try {
      const orderData = {
        amount: Math.round(params.amount * 100),
        currency: params.currency,
        receipt: params.orderId,
        notes: params.metadata || {}
      };

      const auth = Buffer.from(`${this.apiKey}:${this.apiSecret}`).toString('base64');

      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(orderData)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.description || 'Razorpay order creation failed');
      }

      const order = await response.json();

      return {
        success: true,
        checkoutUrl: `https://checkout.razorpay.com/v1/checkout.html?key_id=${this.apiKey}&order_id=${order.id}&amount=${order.amount}&currency=${order.currency}&name=Ad Agency SaaS&callback_url=${params.callbackUrl}`,
        orderId: order.id,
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
      const expectedSignature = crypto
        .createHmac('sha256', this.webhookSecret)
        .update(JSON.stringify(payload))
        .digest('hex');

      if (signature !== expectedSignature) {
        throw new Error('Invalid signature');
      }

      const event = payload;
      const payment = event.payload.payment.entity;

      return {
        success: true,
        orderId: payment.order_id,
        paymentId: payment.id,
        amount: payment.amount / 100,
        status: payment.status === 'captured' ? 'success' : 'failed'
      };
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
    const auth = Buffer.from(`${this.apiKey}:${this.apiSecret}`).toString('base64');

    const response = await fetch(`https://api.razorpay.com/v1/orders/${orderId}`, {
      headers: {
        'Authorization': `Basic ${auth}`
      }
    });

    return await response.json();
  }
}
