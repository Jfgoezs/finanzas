# Finanzas Mini

Personal finance dashboard to record income and expenses and see where the money goes.

**[Live demo](https://finanzas-mini.jfgoezs.online/)** · Next.js 14 · Tailwind CSS · Prisma · PostgreSQL

> 🇪🇸 Dashboard de finanzas personales para registrar ingresos y gastos y visualizar en qué se va el dinero.

## Features

- Create, edit and delete transactions
- Filter by type, category and month, and search by description
- Summary cards for income, expenses and balance
- Line chart of income and expenses over time
- Doughnut chart of expenses by category
- Paginated API with server-side filtering
- Amounts formatted in Colombian pesos (COP)
- Responsive layout

The interface is in Spanish.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 14 (App Router), React 18, Tailwind CSS, Ant Design, Framer Motion |
| Charts | Chart.js, Recharts |
| Backend | Next.js Route Handlers |
| Database | PostgreSQL (Neon), Prisma ORM |
| Deployment | Vercel |

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/transactions` | List transactions. Accepts `tipo`, `categoria`, `mes`, `search`, `page` and `limit` |
| `POST` | `/api/transactions` | Create a transaction |
| `PUT` | `/api/transactions/:id` | Update a transaction |
| `DELETE` | `/api/transactions/:id` | Delete a transaction |

## Getting started

You need Node.js 18.17 or later and a PostgreSQL database.

```bash
git clone https://github.com/Jfgoezs/finanzas.git
cd finanzas
npm install
cp .env.example .env    # then fill in your own values
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To load sample data, run `npm run db:seed`. **This deletes every existing transaction first**, so only use it on a development database.

## Demo data

The live demo runs with `DEMO_MODE=true` on its own database, set in `DEMO_DATABASE_URL`. A daily Vercel cron calls `/api/cron/restore-demo` (protected by `CRON_SECRET`), which **deletes everything** and reloads fictional data from `lib/demo.mjs`, with dates relative to today. Locally, `npm run db:seed:demo` does the same. Without both variables neither one touches any database, and `DATABASE_URL` is never reset.

## Author

**Felipe Goez** · [Portfolio](https://jfgoezs.online/) · [LinkedIn](https://www.linkedin.com/in/jfgoezs/)
