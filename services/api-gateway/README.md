# API Gateway Service

NestJS API Gateway for routing and aggregating microservices.

## Responsibilities

- Authentication & authorization
- Rate limiting
- Request routing to microservices
- Response aggregation
- OpenAPI documentation

## Environment Variables

- `PORT` - Server port (default: 3000)
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `JWT_SECRET` - JWT signing secret

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Docker

```bash
docker build -t api-gateway .
docker run -p 3000:3000 api-gateway
```
