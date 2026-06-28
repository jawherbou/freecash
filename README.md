# Freecash Reward Platform v2

A production-grade rewarded offers platform built with TypeScript, NestJS, Prisma, PostgreSQL, RabbitMQ, Redis, and React.

## Architecture

```
apps/
 ├── api                  # NestJS REST API
 ├── web                  # React frontend
 ├── fraud-worker         # Fraud detection consumer
 ├── reward-worker        # Reward granting consumer
 └── notification-worker  # Notification consumer

packages/
 ├── auth, users, offers, wallet, rewards
 ├── fraud, notifications, events, common
 └── database (Prisma)

infrastructure/kubernetes/  # K8s manifests + HPA
```

### Event Flow

```
OfferCompleted → FraudCheckRequested → FraudCheckPassed → RewardGranted → WalletUpdated → NotificationSent
```

## Quick Start

### Prerequisites

- Node.js 20+
- pnpm 9+
- Docker & Docker Compose

### 1. Start infrastructure

```bash
docker compose up -d
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment

```bash
cp .env.example .env
```

### 4. Setup database

```bash
pnpm db:generate
pnpm db:push
pnpm db:seed
```

### 5. Start development

```bash
# API + Web in parallel
pnpm dev

# Or individually
pnpm dev:api   # http://localhost:3000/api/v1
pnpm dev:web   # http://localhost:5173
```

### Demo Credentials

| Role   | Email              | Password    |
|--------|--------------------|-------------|
| User   | user@test.com      | password123 |
| Admin  | admin@freecash.com | password123 |

## API Endpoints

| Method | Path                  | Description          |
|--------|-----------------------|----------------------|
| POST   | /auth/register        | Register user        |
| POST   | /auth/login           | Login                |
| POST   | /auth/refresh         | Refresh tokens       |
| GET    | /offers               | List active offers   |
| POST   | /offers/start         | Start an offer       |
| POST   | /offers/complete      | Complete an offer    |
| GET    | /wallet               | Get wallet balance   |
| GET    | /wallet/history       | Transaction history  |
| POST   | /wallet/withdraw      | Request withdrawal   |
| GET    | /leaderboard/daily    | Daily leaderboard    |
| GET    | /leaderboard/monthly  | Monthly leaderboard  |
| GET    | /users/me             | Current user profile |
| GET    | /health               | Health check         |

Swagger docs: http://localhost:3000/docs

## Key Design Decisions

- **Ledger-based wallet** — Balance is computed from transactions, never stored as mutable state
- **Event-driven rewards** — Offer completion triggers async fraud check → reward → notification pipeline
- **JWT + Redis sessions** — 15min access tokens, 30-day refresh tokens with Redis session store
- **Fraud rules engine** — Score-based detection with VPN, emulator, velocity, and account age signals
- **Redis caching** — Leaderboards and offer lists cached with TTL

## Testing

```bash
pnpm test:unit
pnpm test
```

## Deployment

```bash
# Build Docker image
docker build -f apps/api/Dockerfile -t freecash/api .

# Apply Kubernetes manifests
kubectl apply -f infrastructure/kubernetes/
```

## Tech Stack

| Layer          | Technology              |
|----------------|-------------------------|
| Frontend       | React + TypeScript      |
| Backend        | NestJS + TypeScript     |
| ORM            | Prisma                  |
| Database       | PostgreSQL              |
| Messaging      | RabbitMQ                |
| Cache          | Redis                   |
| Infrastructure | Kubernetes              |
| CI/CD          | GitHub Actions          |
