# Billing Service

NestJS service for payments, wallets, and commission management.

## Responsibilities

- Payment processing (Stripe, PayPal, Coinbase, etc.)
- Wallet management
- Commission calculation and deduction
- Payment webhook handling
- Transaction logging

## Environment Variables

- `PORT` - Server port (default: 3003)
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `STRIPE_SECRET_KEY`
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`
- `COINBASE_API_KEY`
