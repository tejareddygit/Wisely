# SpendWise — Personal Finance & Smart Spending Assistant

![MERN](https://img.shields.io/badge/Stack-MERN-059669)
![Tests](https://img.shields.io/badge/Tests-98%20passed-brightgreen)
![Deployment](https://img.shields.io/badge/Deployment-Render-46E3B7)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)

SpendWise is a full-stack personal finance application designed to help users understand their spending habits, manage monthly budgets, build emergency savings and work towards long-term financial goals.

Developed as part of the Frigga Cloud technical assessment using the MERN stack and the Code0 VS Code extension.

**[Live Demo](https://wisely-9lib.onrender.com)** | **[GitHub Repository](https://github.com/tejareddygit/Wisely)** | **[Code0 Usage Documentation](docs/ai-usage-log.md)**

> The application is hosted on Render's free tier. The first request after inactivity may take 50 seconds or more. Create a test account using demonstration data; no bank connection is required.

## Table of Contents

- [Problem Statement](#problem-statement)
- [Features](#features)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Financial Design](#financial-design)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [API Reference](#api-reference)
- [Local Setup](#local-setup)
- [Testing](#testing)
- [Code0 Development Experience](#code0-development-experience)
- [Deployment](#deployment)
- [Limitations and Future Enhancements](#limitations-and-future-enhancements)

## Problem Statement

Traditional expense trackers often focus on recording transactions without helping users distinguish essential spending from discretionary purchases or long-term aspirations. They may also treat transfers into savings as expenses, creating misleading financial summaries.

SpendWise addresses these problems through spending classification, separate savings goals, ledger-derived account balances, monthly budget planning and educational investment calculators.

## Features

| Module                  | Capabilities                                                                                      |
| ----------------------- | ------------------------------------------------------------------------------------------------- |
| Authentication          | Registration, login, logout, protected routes and session verification with retry handling        |
| Dashboard               | Account balances, monthly income, expenses, surplus, spending charts and rule-based insights      |
| Transactions            | Create, edit, delete, search and filter income, expenses and transfers                            |
| Smart classification    | Responsible Spending, Bonus Spending and Dream Purchases; warnings with user-controlled overrides |
| Accounts and categories | Manage cash, bank and wallet accounts and create custom transaction categories                    |
| Dream goals             | Set targets, contribute, withdraw and monitor progress                                            |
| Emergency fund          | Separate emergency savings interface and progress tracking                                        |
| Monthly budget          | Allocate planned income and compare allocations against recorded activity                         |
| Investment learning     | Illustrative FD, RD and government bond calculators                                               |
| Settings                | User information and light, dark and system themes                                                |

## Application Screenshots

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Dark Mode

![Dark dashboard](docs/screenshots/dashboard-dark.png)

### Authentication and Transaction Management

| Login                                | New Transaction                                          |
| ------------------------------------ | -------------------------------------------------------- |
| ![Login](docs/screenshots/login.png) | ![New transaction](docs/screenshots/new-transaction.png) |

![Transaction history](docs/screenshots/transactions.png)

### Accounts and Savings Goals

![Accounts](docs/screenshots/accounts.png)

| Dream Goals                                      | Emergency Fund                                         |
| ------------------------------------------------ | ------------------------------------------------------ |
| ![Dream goals](docs/screenshots/dream-goals.png) | ![Emergency fund](docs/screenshots/emergency-fund.png) |

### Budget and Investment Learning

| Monthly Budget                         | Investment Learning                                     |
| -------------------------------------- | ------------------------------------------------------- |
| ![Budget](docs/screenshots/budget.png) | ![Investment learning](docs/screenshots/investment.png) |

### Settings

![Settings](docs/screenshots/settings.png)

## Technology Stack

| Layer                   | Technologies                                                      |
| ----------------------- | ----------------------------------------------------------------- |
| Frontend                | React, Vite, Tailwind CSS, React Router                           |
| Visualization           | Recharts, Lucide React                                            |
| API client              | Axios                                                             |
| Backend                 | Node.js, Express.js                                               |
| Database                | MongoDB Atlas, Mongoose                                           |
| Authentication          | JWT, bcryptjs, HTTP-only cookies                                  |
| Validation and security | Zod, Helmet, CORS, express-rate-limit, origin validation          |
| Testing                 | Node.js test runner, assert/strict, Postman, browser verification |
| Development             | VS Code, Git, GitHub, Code0                                       |
| Hosting                 | Render                                                            |

## System Architecture

```mermaid
flowchart TD
    U[User Browser] --> F[React Frontend]
    F -->|Axios / REST API| E[Express Server]
    E --> M[Authentication and Origin Middleware]
    M --> C[Controllers and Zod Validation]
    C --> S[Financial Services]
    C --> D[Mongoose Models]
    S --> D
    D --> DB[(MongoDB Atlas)]
```

The frontend and backend are separated into modular directories. Controllers handle HTTP requests, services encapsulate reusable business logic, validators check request payloads, and Mongoose models define persistence rules.

In production, Express serves the compiled React application and REST API from a single origin. This simplifies cookie-based authentication and avoids cross-site cookie dependencies.

## Financial Design

### Spending Classification

| Classification                | Meaning                                 | Examples                                 |
| ----------------------------- | --------------------------------------- | ---------------------------------------- |
| Responsible Spending (`need`) | Essential or necessary expenditure      | Rent, groceries, education               |
| Bonus Spending (`want`)       | Discretionary expenditure               | Entertainment, dining out                |
| Dream Purchase (`dream`)      | Spending towards a long-term aspiration | A desired laptop or other major purchase |

Expense categories provide a suggested classification. Users can override the suggestion after acknowledging a warning. Classification is stored on the transaction itself.

### Integer-Based Monetary Calculations

All persisted monetary amounts use integer paise rather than floating-point rupees. For example, ₹1,250.50 is represented as `125050`.

Safe integer validation and checked arithmetic help prevent fractional paise and unsafe numeric aggregation.

### Ledger-Derived Balances

Account balances are calculated from opening balances and recorded transactions:

```text
Current Balance = Opening Balance + Income - Expenses
                  + Incoming Transfers - Outgoing Transfers
```

Transfers change the distribution of money between accounts without increasing income or expenses. Editing or deleting transactions changes the derived balance rather than requiring a separately maintained balance field.

### Savings Protection

Dream goals and emergency funds use dedicated savings accounts. Contributions and withdrawals are represented as transfers.

For transaction updates, the previous transaction's financial effect is reversed before the proposed transaction is applied. The projected balance is checked before the operation is accepted.

```text
Projected Balance = Current Balance - Old Effect + New Effect
```

This prevents sequential operations from creating or worsening negative savings balances. Ordinary account overdrafts remain permitted by design.

### Monthly Budget and Insights

Budgets allocate planned income across responsible spending, bonus spending, dream savings, emergency savings and investments. Allocations cannot exceed planned income.

Monthly surplus is income minus expenses, while allocated savings represent balances held in goal accounts. Dream purchase expenses are distinguished from net dream savings contributions. Investment allocations are planned amounts; actual investments are not tracked in V1.

Insights use deterministic rules rather than an external AI service.

## Database Design

```mermaid
erDiagram
    USER ||--o{ ACCOUNT : owns
    USER ||--o{ CATEGORY : owns
    USER ||--o{ TRANSACTION : records
    USER ||--o{ GOAL : creates
    USER ||--o{ BUDGET : plans
    ACCOUNT ||--o{ TRANSACTION : source
    ACCOUNT o|--o{ TRANSACTION : destination
    CATEGORY o|--o{ TRANSACTION : classifies
    ACCOUNT ||--o| GOAL : supports
```

| Collection   | Purpose                                                                |
| ------------ | ---------------------------------------------------------------------- |
| Users        | Identity, hashed password and user preferences                         |
| Accounts     | Account type, name, opening balance and ownership                      |
| Categories   | Income and expense categories with suggested classification            |
| Transactions | Amount, type, account references, classification, description and date |
| Goals        | Dream or emergency target linked to a savings account                  |
| Budgets      | Monthly planned income and allocation amounts                          |

Registration and goal creation use MongoDB transactions to avoid partial creation of related records. Budget records are scoped by user and month. Financial queries are scoped to the authenticated user.

## Project Structure

```text
Wisely/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── Components/
│   │   ├── Context/
│   │   ├── Hooks/
│   │   ├── Layout/
│   │   ├── Pages/
│   │   ├── Utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── vite.config.js
│   └── package.json
├── docs/
│   ├── screenshots/
│   └── ai-usage-log.md
└── README.md
```

## API Reference

Base path: `/api`. Financial endpoints require an authenticated session. Monetary request and response fields are expressed in integer paise unless otherwise specified.

| Method | Endpoint                   | Description                         |
| ------ | -------------------------- | ----------------------------------- |
| GET    | `/health`                  | API health check                    |
| POST   | `/auth/register`           | Register user                       |
| POST   | `/auth/login`              | Authenticate user                   |
| POST   | `/auth/logout`             | Clear authentication cookie         |
| GET    | `/auth/me`                 | Retrieve authenticated user         |
| GET    | `/accounts`                | List accounts and derived balances  |
| POST   | `/accounts`                | Create account                      |
| GET    | `/categories`              | List categories                     |
| POST   | `/categories`              | Create category                     |
| GET    | `/transactions`            | List transactions                   |
| POST   | `/transactions`            | Create transaction                  |
| PUT    | `/transactions/:id`        | Update transaction                  |
| DELETE | `/transactions/:id`        | Delete transaction                  |
| GET    | `/dashboard?month=YYYY-MM` | Monthly financial summary           |
| GET    | `/goals`                   | List savings goals and progress     |
| POST   | `/goals`                   | Create savings goal                 |
| GET    | `/budgets?month=YYYY-MM`   | Retrieve monthly budget and actuals |
| PUT    | `/budgets`                 | Create or update monthly budget     |

State-changing API requests must include an `Origin` header matching the configured `CLIENT_URL`. Browsers normally provide this automatically; configure it manually when testing through Postman.

## Local Setup

### Prerequisites

- Node.js 22.12+ (or a compatible newer LTS release) and npm
- Git
- MongoDB Atlas connection or a transaction-capable MongoDB replica set

### 1. Clone the repository

```bash
git clone https://github.com/tejareddygit/Wisely.git
cd Wisely
```

### 2. Install dependencies

```bash
npm ci --prefix backend
npm ci --prefix frontend
```

### 3. Configure environment variables

Create `backend/.env`:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
CLIENT_URL=http://localhost:5173
```

Generate a secure JWT secret locally:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Use a MongoDB database user with appropriate permissions and configure network access for the application. Never commit actual credentials or JWT secrets.

### 4. Start the backend

```bash
cd backend
npm run dev
```

### 5. Start the frontend in another terminal

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173`. The API health endpoint is `http://localhost:5000/api/health`.

## Testing

The backend includes automated unit tests using Node.js's built-in test runner.

```bash
npm test --prefix backend
```

| Test Suite                 | Passed |
| -------------------------- | -----: |
| Monetary precision         |     14 |
| Transaction validation     |     32 |
| Budget validation          |     28 |
| Savings balance protection |     24 |
| **Total**                  | **98** |

![Automated test results](docs/screenshots/automated-tests.png)

Tests cover valid and invalid payloads, integer overflow, transaction classification, budget limits, savings withdrawals and the financial effects of editing or deleting transactions.

Additional manual verification was performed using Postman and the browser. All 13 final production verification checks passed, covering authentication, dashboard, transactions, savings, budgets, investment calculators, themes and session persistence.

Frontend quality checks:

```bash
npm run lint --prefix frontend
npm run build --prefix frontend
```

Unit tests validate isolated logic and do not constitute comprehensive database integration, concurrency or security testing.

## Code0 Development Experience

Code0 was used as an AI-assisted architecture planning and code review tool during development. Recommendations were evaluated against project requirements, implemented where appropriate and checked through local testing.

| Activity | Focus                              | Outcome                                                                                   |
| -------- | ---------------------------------- | ----------------------------------------------------------------------------------------- |
| 1        | Architecture planning              | Modular MERN architecture, account-based transfers and integer paise design               |
| 2        | Authentication and security review | Improved password validation, origin checks and startup configuration                     |
| 3        | Financial logic review             | Improved savings account rules, budget aggregation and financial terminology              |
| 4        | Final application review           | Savings protection, authentication retry handling, checked arithmetic and automated tests |

The detailed activity log documents the tasks, Code0 recommendations, implementation decisions, verification and known limitations.

**[Read the complete Code0 usage log](docs/ai-usage-log.md)**

## Deployment

SpendWise is deployed as a single Render web service with MongoDB Atlas for persistence.

| Configuration    | Value           |
| ---------------- | --------------- |
| Runtime          | Node.js         |
| Branch           | `main`          |
| Root directory   | Repository root |
| Health check     | `/api/health`   |
| Frontend API URL | `/api`          |

Build command:

```bash
npm ci --prefix frontend --include=dev && npm run build --prefix frontend && npm ci --prefix backend
```

Start command:

```bash
npm start --prefix backend
```

Production environment variables:

| Variable       | Value                              |
| -------------- | ---------------------------------- |
| `NODE_ENV`     | `production`                       |
| `MONGO_URI`    | Secure MongoDB connection string   |
| `JWT_SECRET`   | Secure production secret           |
| `CLIENT_URL`   | `https://wisely-9lib.onrender.com` |
| `VITE_API_URL` | `/api`                             |

Render provides the server port automatically. Production authentication uses secure HTTP-only cookies and same-origin API requests.

![Successful deployment](docs/screenshots/deployment.png)

## Limitations and Future Enhancements

### Current Limitations

- Savings balance validation does not guarantee atomic protection against concurrent withdrawal requests.
- Ledger-derived balance calculations may require optimization as transaction volume grows.
- Ordinary accounts permit negative balances.
- Investment calculators are educational estimates; they do not execute or track investments.
- Dream purchase expenses are not explicitly linked to individual goals.
- JWT logout clears the browser cookie but does not immediately revoke a previously issued token.
- Render's free instance may introduce cold-start delays.

### Future Enhancements

- Database-level concurrency protection and expanded integration tests.
- Recurring transactions, pagination and financial report exports.
- Goal-linked purchases and enhanced budget variance analysis.
- Actual investment tracking and additional educational content on SIPs and IPOs.
- Optional AI-assisted spending insights with user-controlled recommendations.

## Author

**Teja Reddy**  
M.Tech Computer Science — University of Hyderabad  
[GitHub](https://github.com/tejareddygit)

Developed for the Frigga Cloud technical assessment, December 2026.

---

SpendWise is an educational personal finance management application, not a banking platform or financial advisory service. Investment calculations are illustrative and exclude taxes and fees.
