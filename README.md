# 🇧🇷 IR SaaS — Plataforma de Declaração de Imposto de Renda

SaaS multi-tenant para declaração de **IRPF e IRPJ** no Brasil, com suporte a contadores, simulador de imposto, upload de documentos com OCR e pagamentos integrados.

---

## 🏗️ Stack

| Camada | Tecnologia |
|---|---|
| **Frontend** | Next.js 14 (App Router) + TypeScript + Tailwind CSS |
| **Backend** | NestJS + TypeScript |
| **Banco** | PostgreSQL + Prisma ORM |
| **Cache / Filas** | Redis + BullMQ |
| **Auth** | JWT + OAuth Google + 2FA (TOTP) |
| **Storage** | AWS S3 |
| **Pagamentos** | Stripe + Mercado Pago |
| **Monitoramento** | Sentry |

---

## 📁 Estrutura do Projeto

```
azure-planetary/
├── frontend/          # Next.js 14 — App Router
├── backend/           # NestJS — REST API
│   └── prisma/        # Schema + migrations
├── docker-compose.yml # PostgreSQL + Redis local
└── README.md
```

---

## 🚀 Rodando localmente

### Pré-requisitos
- Node.js 20+
- Docker + Docker Compose

### 1. Subir banco de dados e Redis

```bash
docker-compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # configure suas variáveis
npm install
npx prisma migrate dev
npm run start:dev
```

API disponível em: `http://localhost:3001/api/v1`  
Swagger docs: `http://localhost:3001/api/docs`

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local   # configure suas variáveis
npm install
npm run dev
```

App disponível em: `http://localhost:3000`

---

## 🔑 Variáveis de Ambiente

### Backend (`backend/.env`)
| Variável | Descrição |
|---|---|
| `DATABASE_URL` | Connection string PostgreSQL |
| `REDIS_URL` | URL do Redis |
| `JWT_ACCESS_SECRET` | Secret do JWT de acesso |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `AWS_S3_BUCKET` | Nome do bucket S3 |
| `STRIPE_SECRET_KEY` | Chave secreta Stripe |
| `MERCADOPAGO_ACCESS_TOKEN` | Token Mercado Pago |

### Frontend (`frontend/.env.local`)
| Variável | Descrição |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL da API backend |
| `AUTH_SECRET` | NextAuth secret |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |

---

## 🧮 Funcionalidades MVP

- ✅ Autenticação (e-mail/senha + Google + 2FA TOTP)
- ✅ Multi-tenant por subdomínio/slug
- ✅ Declarações IRPF (CRUD + fluxo de aprovação)
- ✅ Simulador IRPF 2025 (simplificado vs completo + recomendação)
- ✅ Upload de documentos (S3 presigned URL)
- ✅ RBAC (Admin, Contador, Cliente PF, Cliente PJ)
- ✅ Dashboard com status e histórico
- ✅ Conformidade LGPD (consent, export, delete)
- 🚧 OCR automático (Textract) — v2
- 🚧 Pagamentos Stripe/MP — v2
- 🚧 Integração e-CAC Receita Federal — v3

---

## 📖 Documentação

A arquitetura completa do sistema está descrita em [`arquitetura-saas-ir.md`](./arquitetura-saas-ir.md).

---

## 📄 Licença

MIT © 2026 IR SaaS
