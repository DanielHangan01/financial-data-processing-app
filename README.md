# RiskView: Financial Data Processing Platform

A full-stack web application for automated financial data processing, risk/return analysis, and investment scenario modelling. Built for investment professionals who need structured views of equity, fixed income, and multi-asset return decompositions.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Running with Docker Compose](#running-with-docker-compose)
  - [Running Locally (Development)](#running-locally-development)
- [Environment Variables](#environment-variables)
- [Features](#features)
- [API Reference](#api-reference)
- [User Roles](#user-roles)
- [Data Formats](#data-formats)

---

## Overview

RiskView processes and visualises complex financial metrics across asset classes:

- **Risk/Return Assumptions** - Mean return, volatility, VaR, CVaR across time horizons
- **Core & Non-Core Equity Return Decomposition** - Income yield, economic growth, P/E re-rating (CAPM-based)
- **Fixed Income Return Decomposition** - Carry, rolldown, curve change, FX return
- **Scenario Explorer** - Custom parameter overrides and forward projection calculations
- **Data Management** - Upload, audit trail, asset visibility control, custom universes

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                      Nginx (HTTPS)                   │
│              reverse proxy + TLS termination         │
└────────────┬──────────────────────────┬─────────────┘
             │                          │
     ┌───────▼──────┐          ┌────────▼──────┐
     │  Next.js 15  │          │  FastAPI      │
     │  (Frontend)  │◄────────►│  (Backend)    │
     │  React 18    │  REST    │  Python 3.11  │
     └──────────────┘          └───────┬───────┘
                                       │
                          ┌────────────┼────────────┐
                          │            │             │
                   ┌──────▼─────┐  ┌──▼───┐   ┌────▼────┐
                   │ PostgreSQL │  │Redis │   │ File    │
                   │    17.1    │  │Cache │   │ Storage │
                   └────────────┘  └──────┘   └─────────┘
```

All services are orchestrated via Docker Compose. Nginx handles HTTPS termination and proxies API requests to the FastAPI backend and page requests to the Next.js frontend.

---

## Tech Stack

### Backend (`riskview-back`)

| Layer | Technology |
|---|---|
| Framework | FastAPI 0.115 + Uvicorn |
| Language | Python 3.11 |
| ORM | SQLAlchemy 2.0 |
| Database | PostgreSQL 17.1 |
| Cache | Redis 5.2 (SSL/TLS) |
| Auth | JWT (PyJWT) + bcrypt |
| Data Processing | Pandas, NumPy, PyArrow |
| File Formats | Parquet, Excel (openpyxl, XlsxWriter) |
| Validation | Pydantic 2 |

### Frontend (`riskview-front`)

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5 |
| UI | Material UI 6 + Tailwind CSS 3 |
| State | React Redux 9 |
| HTTP | Axios 1.7 |
| Charts | Recharts, Chart.js, MUI X Charts |
| File Upload | react-dropzone |
| Build | Turbopack |

---

## Project Structure

```
financial-data-processing-app/
├── riskview-back/
│   ├── main.py                      # FastAPI app entry point + router registration
│   ├── reset_db.py                  # Database schema initialisation
│   ├── populate_db.py               # Demo data seeder
│   ├── requirements.txt             # Production dependencies
│   ├── requirements-dev.txt         # Dev dependencies
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── src/
│   │   ├── auth.py                  # JWT auth, registration, role management
│   │   ├── enums.py                 # Domain enumerations
│   │   ├── database/
│   │   │   ├── database.py          # PostgreSQL connection
│   │   │   └── models.py            # SQLAlchemy ORM models
│   │   ├── schemas/                 # Pydantic request/response models
│   │   ├── routes/
│   │   │   ├── reference/           # Reference date endpoints
│   │   │   ├── equity/              # Core & non-core equity endpoints
│   │   │   ├── fixed_income/        # Fixed income endpoints
│   │   │   ├── custom_assets/       # Custom universe CRUD
│   │   │   └── utils/               # Scenario explorer, volatility upload
│   │   └── importers/               # Parquet/Excel data import handlers
│   └── calculations_package/        # Equity return projection engine
│
└── riskview-front/
    ├── src/
    │   ├── app/                     # Next.js App Router pages
    │   │   ├── risk-return-assumptions/
    │   │   ├── core-equity-assets/
    │   │   ├── non-core-equity-assets/
    │   │   ├── fixed-income-assets/
    │   │   ├── scenario-explorer/
    │   │   └── data-management/
    │   ├── components/              # Reusable React components
    │   ├── utils/
    │   │   ├── api.ts               # All API client functions
    │   │   └── axiosInstance.ts     # Axios with JWT interceptor
    │   ├── types/                   # TypeScript type definitions
    │   └── styles/                  # Global styles + MUI theme
    ├── mock-server/                 # json-server for offline development
    ├── Dockerfile
    └── next.config.ts
```

---

## Getting Started

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and Docker Compose
- (For local dev) Python 3.11+, Node.js 20+

### Running with Docker Compose

The recommended way to run the full stack uses the consolidated root-level compose file:

```bash
# From the repository root
cp .env-example .env
# (edit .env and set SECRET_KEY, DB credentials, REDIS_PASSWORD, etc.)

# Start all services (Nginx, frontend, backend, PostgreSQL, Redis)
docker compose up
```

The application will be available at `https://localhost`.

To seed the database with demo data on first run, set in `.env`:

```
RESET_DB=true
POPULATE_DB=true
```

> The per-subproject `riskview-back/docker-compose.yml` and `riskview-front/docker-compose.yml` are kept for backward compatibility — running either still brings up the full stack. The root-level file is the canonical entry point going forward.

### Running Locally (Development)

**Backend:**

```bash
cd riskview-back

python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt

# Initialise database schema (requires a running PostgreSQL instance)
python reset_db.py

# Optional: seed demo data
python populate_db.py

# Start dev server with auto-reload
bash local.sh
# or: fastapi dev main.py
```

**Frontend:**

```bash
cd riskview-front

npm install
npm run dev
# Available at http://localhost:3000
```

**Frontend with mock server (no backend required):**

```bash
cd riskview-front

npm install
node mock-server/mock-server.js &          # Start mock API on port 3001
NEXT_PUBLIC_API_URL='http://localhost:3001' npm run dev
```

---

## Environment Variables

### Backend (`.env` in `riskview-back/`)

| Variable | Description | Example |
|---|---|---|
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_NAME` | Database name | `riskview` |
| `DB_USER` | Database user | `postgres` |
| `DB_PASS` | Database password | `secret` |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PASSWORD` | Redis password | `secret` |
| `SECRET_KEY` | JWT signing secret | (long random string) |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token TTL | `60` |
| `FRONTEND_HOST` | CORS allowed origin | `https://localhost` |
| `ROOT_PATH` | API root path prefix | `/api` |
| `BACKEND_PORT` | Uvicorn listen port | `8000` |
| `RESET_DB` | Re-initialise schema on start | `false` |
| `POPULATE_DB` | Seed demo data on start | `false` |

### Frontend (`.env.local` in `riskview-front/`)

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `https://localhost/api` |
| `FRONTEND_PORT` | Next.js listen port | `3000` |

---

## Features

### Pages

| Route | Description |
|---|---|
| `/risk-return-assumptions` | Risk/return metrics table with time horizon selector and XLSX export |
| `/core-equity-assets` | CAPM-based return decomposition for core equity regions |
| `/non-core-equity-assets` | Return decomposition for non-core/emerging markets equity |
| `/fixed-income-assets` | Fixed income return breakdown (carry, rolldown, curve, FX) |
| `/scenario-explorer` | Override parameters and run forward projections on demand |
| `/data-management` | Upload data files, manage asset visibility, create/edit universes |

### Key Capabilities

- **Time Horizon Filtering** - Adjustable slider for 1-year to 80-year projections
- **Reference Date Navigation** - Paginated historical snapshots
- **Custom Asset Universes** - Group assets into named portfolios (MAINTAINER only)
- **Multi-format Data Upload** - Parquet (risk/return), Excel (benchmarks, decompositions)
- **Audit Trail** - Update history log for all data changes
- **Export** - Download any table as `.xlsx`
- **Scenario Calculator** - Interactive equity and fixed income scenario engine

---

## API Reference

### Authentication

| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/login` | Login, returns JWT |
| `POST` | `/auth/register` | Register user (MAINTAINER only) |
| `GET` | `/auth/validate-token` | Validate JWT |

### Data Retrieval

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/reference-dates` | List reference dates (paginated) |
| `GET` | `/api/risk-return` | Risk/return metrics |
| `GET` | `/api/core-equity-return` | Core equity decomposition |
| `GET` | `/api/non-core-equity-return` | Non-core equity decomposition |
| `GET` | `/api/fixed-income-return` | Fixed income decomposition |
| `GET` | `/api/core-equity-evolution` | Core equity value projection |
| `GET` | `/api/non-core-equity-value-evolution` | Non-core equity projection |
| `GET` | `/api/fixed-income-value-evolution` | Fixed income projection |
| `GET` | `/api/equity-parameters` | Equity scenario default parameters |
| `GET` | `/api/fixed-income-parameters` | Fixed income scenario default parameters |
| `GET` | `/api/update-history` | Audit trail |

Query parameters vary by endpoint; common ones: `reference_date`, `time_horizon`, `time_interval`, `return_type` (`json` or `xlsx`).

### Data Upload (MAINTAINER only)

| Method | Path | Accepted Format |
|---|---|---|
| `POST` | `/api/upload/risk-return` | Parquet |
| `POST` | `/api/upload/benchmarks` | Excel |
| `POST` | `/api/upload/return-decomposition` | Excel |
| `POST` | `/api/upload/equity-return` | Excel |
| `POST` | `/api/upload/volatilities` | Binary |

### Asset & Universe Management

| Method | Path | Description |
|---|---|---|
| `GET` | `/assets` | List all assets |
| `GET` / `POST` | `/api/assets/visibility` | Get / update asset visibility |
| `GET` / `POST` | `/api/custom-asset-universe` | List / create universes |
| `GET` / `PUT` / `DELETE` | `/api/custom-asset-universe/{id}` | Read / update / delete a universe |

### Calculations

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/calculate-equity-table` | Run equity scenario with custom parameters |
| `POST` | `/api/calculate-fixed-income-table` | Run fixed income scenario with custom parameters |

---

## User Roles

| Role | Capabilities |
|---|---|
| `POWER_USER` | View all data, run scenario calculations |
| `MAINTAINER` | All POWER_USER capabilities + upload data, manage assets/universes, register users |

---

## Data Formats

### Risk/Return Upload (Parquet)

Columns: `asset`, `reference_date`, `time_horizon`, `time_interval`, `mean_return`, `volatility`, `var`, `cvar`

### Return Decomposition Upload (Excel)

Sheets for core equity, non-core equity, and fixed income. Column schemas are validated on import.

### Benchmark Upload (Excel)

Standard benchmark reference data linked to asset identifiers.
