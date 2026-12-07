# Finance Tracker

**An IDR-first personal finance workspace with an auditable ledger and a local AI assistant.**

See how spending, savings, investments, and debt change your financial position. Finance Tracker connects those views to the same records, with budgeting, cash-flow planning, and AI-assisted entry for people managing their finances across several accounts.

[Product](#product-overview) · [Demo](#product-demo) · [Architecture](#system-architecture) · [Evaluation](#performance--evaluation) · [Setup](#getting-started)

![Finance Tracker dashboard showing demo balances, monthly cash flow, and daily trends](docs/images/product/dashboard.webp)

## Product Overview

### Problem and product hypothesis

A cash balance alone cannot tell you what is available to spend, how much is reserved for a goal, or whether debts and priced assets are changing your net worth. Separating those records across apps makes it harder to trace why a number changed.

The product hypothesis is that a shared ledger and explicit planning rules can make those changes easier to understand and verify. The intended users manage multiple cash or bank accounts, save for goals, hold investments, or plan around recurring bills.

## Product Experience

### Dashboard and accounts

Start with cash across accounts, income and expenses for the selected month, and the share of income left after expenses. Daily cash flow, balance history, spending categories, and month-over-month comparisons help explain the figures. Accounts can represent bank balances, cash, or investment-account cash, with editable opening balances and details.

The dashboard links directly to transactions, budgets, financial health, and net worth. A transfer moves cash between accounts while preserving total cash. Stock holdings are valued separately from brokerage cash.

### Transactions

Record income, expenses, or transfers against their accounts. Search the full history, including categories and notes, and filter by type, account, group, and date range. Matching totals cover all filtered records, including records outside the current page. Groups collect transactions for an activity such as a trip while preserving each record's spending category.

Edit or delete eligible records. Read receipt prepares one expense draft from an image's final total. Review its amount, account, date, and category before confirming it on Transactions.

![Transaction history showing a saved IDR 75,000 lunch expense, categories, accounts, and matching totals](docs/images/product/transactions.webp)

### Monthly budgets

Set a spending limit for each category and review the amount spent, amount remaining, and progress toward the limit. Budget use follows recorded expenses in the selected month. Edit a limit when your plan changes and enable rollover where needed.

In the demo, Food spending is IDR 1,275,000 against an updated IDR 1,800,000 limit, leaving IDR 525,000. The total budget and remaining amount update from the same records.

![Monthly budgets showing category progress, spending limits, and remaining Food budget](docs/images/product/budget.webp)

### Financial goals

Set a target amount and date, then allocate contributions from an account. Each goal shows saved money, progress, remaining amount, and time until its target date. Contribution history keeps the source account and allocation history readable.

The demo Emergency fund reaches IDR 6,500,000 of its IDR 10,000,000 target, or 65%. Contributions reserve existing cash. They do not reduce the account's cash balance until an actual cash transaction is recorded.

![Financial goals showing Emergency fund and Travel fund progress with account-linked contributions](docs/images/product/goals.webp)

### Investments

Track IDX stock purchases and sales, brokerage cash, fees, cost basis, and realized or unrealized gains. Portfolio, Watchlist, and Trade history tabs separate current holdings from instruments you follow and the transactions that created those holdings. Correcting a trade recalculates holdings and cash. Invalid share or cash histories are rejected.

Fractional lots and shares and four-decimal trade prices are supported. Daily closing prices show their date and source. In the demo, holdings worth IDR 6,900,000 have an IDR 6,300,000 cost basis and an IDR 600,000 unrealized gain.

![Investment portfolio showing fictional demo holdings, brokerage cash, valuations, and gains](docs/images/product/investments.webp)

### AI assistant and receipt drafts

Ask questions about recorded balances, spending, budgets, goals, debts, or financial health. The assistant can read permitted financial context and prepare editable transaction drafts. Conversations and pending drafts are saved, so you can return to them after reloading.

Receipt images are stored privately. Unknown amounts, dates, or accounts remain blank for review. An AI draft becomes a financial transaction when you choose Confirm transaction on Transactions.

![AI assistant conversation with a demo question about the remaining Food budget and its example response](docs/images/product/ai-assistant.webp)

### Contextual AI insights

Financial pages generate a short explanation when their data is ready. Insights follow the selected month, filters, language, and analysis inputs. Choose Reanalyse for another analysis or Discuss with AI to open its saved conversation.

Page insights use aggregate figures and recognized category labels. Account names, transaction descriptions, counterparties, and stock symbols stay out of the model request. You can keep using the page while analysis is waiting or unavailable.

![Dashboard AI insights explaining updated income, spending, cash, and remaining budget using demo data](docs/images/product/ai-insights.webp)

### Net worth

Combine cash, priced stocks, outstanding receivables, and unpaid debt. The breakdown distinguishes allocated from unallocated cash and keeps account balances visible. Savings allocations remain part of cash assets, preventing goals and sinking funds from being counted twice.

The demo totals IDR 19,275,000 from IDR 13,375,000 cash, IDR 6,900,000 stocks, IDR 500,000 receivables, and IDR 1,500,000 debt. Missing stock prices produce an incomplete total with a labeled known subtotal.

![Net-worth view showing cash accounts, stock valuations, receivables, debt, and allocated cash](docs/images/product/net-worth.webp)

### Planning, repayments, and financial health

| Capability | What you can do |
| --- | --- |
| Debts and receivables | Record partial repayments, inspect payment history, and keep the linked cash transactions consistent with outstanding amounts. |
| Recurring schedules and reconciliation | Plan income, expenses, and transfers with optional end dates, record due entries manually, project payday balances, and reconcile accounts. |
| Financial calendar | Review recurring cash-flow dates, debt deadlines, and sinking-fund targets in one monthly calendar. |
| Sinking funds | Reserve account cash for expected expenses, review allocation/release history, calculate suggested monthly savings, and record a linked expense when the money is spent. |
| Expense calculator | Explore dated planned incomes and expenses alongside recorded cash and recurring cash flow, without posting transactions. |
| Reports | Review monthly cash flow, category distributions, and spending changes using the selected reporting period. |
| Financial health | Review calculated ratios, formulas, transaction behavior, missing inputs, and a heuristic score. Current-month results are provisional; analysis inputs do not change financial records. |

### Gold and foreign-currency balances

Track original quantities and show IDR reference values without creating IDR cash transactions. The supported holdings include gold and THB. See the [valuation rules and migration requirements](https://github.com/Maull09/finance-tracker/blob/main/docs/gold-foreign-currency.md).

## Product Decisions & Success Criteria

| Decision | Product rationale | Engineering implication |
| --- | --- | --- |
| Keep allocations separate from cash movement | A goal can reserve cash while it stays in its original account | Goal and sinking-fund records retain their own semantics |
| Require review before posting an AI draft | Users can correct merchant, amount, category, and account | Explicit confirmation gates financial writes |
| Show incomplete valuations | Users can see why an asset is missing from a total | Missing reference quotes are surfaced as incomplete data |
| Keep original asset quantities | Users can distinguish a balance change from a price move | Dated holding snapshots and market references are stored separately |

### Proposed success criteria

| Measure | How to evaluate it |
| --- | --- |
| Ledger consistency | Trace a sample of expenses, transfers, trades, and repayments to their balance and report effects |
| Draft quality | Compare extracted receipt fields with reviewed entries and record correction rates |
| Task completion | Observe whether users can find remaining budget, record an expense, and explain a net-worth change |
| Reliability guardrail | Track duplicate writes, ownership violations, and stale or missing valuation data |

These criteria are proposed. The repository provides a fictional walkthrough and automated checks.

## Product Demo

[Watch the 60-second walkthrough](https://github.com/Maull09/finance-tracker/blob/main/docs/media/finance-tracker-demo.mp4). The recording follows the product interface using fictional data and prepared AI responses.

The screenshots follow one connected demo. Opening cash is IDR 13,450,000, with IDR 8,000,000 income and IDR 3,200,000 expenses for the month.

1. Save an IDR 75,000 lunch expense to Main account. Cash becomes IDR 13,375,000 and monthly expenses become IDR 3,275,000.
2. Update the Food limit to IDR 1,800,000. Its recorded IDR 1,275,000 spending leaves IDR 525,000 available in that budget.
3. Allocate IDR 500,000 to Emergency fund. Its progress reaches 65%. Total reserved cash becomes IDR 8,250,000 while total cash stays IDR 13,375,000.
4. Ask the AI assistant about the Food budget and review contextual insights against the updated records.
5. Review the pictured fixture's net worth. Cash plus IDR 6,900,000 stocks and IDR 500,000 receivables, less IDR 1,500,000 debt, totals IDR 19,275,000.

## Key Engineering Highlights

- **User-scoped data access.** Supabase Auth and PostgreSQL ownership policies protect financial records.
- **Shared ledger rules.** Transactions, trades, and repayments feed multiple views through shared calculations.
- **Reviewed AI writes.** Ollama, LangChain, and LangGraph support explanations and receipt drafts. Posting remains an explicit application action.
- **Separate background workloads.** BullMQ queues automatic insights. Financial-read caching uses a separate Redis service.
- **Native asset valuation.** Gold and foreign currency preserve the original quantity alongside dated IDR reference values.

## System Architecture

```mermaid
flowchart LR
    User --> UI[Next.js dashboard]
    UI --> API[User-scoped API routes]
    API --> Auth[Supabase Auth]
    API --> DB[(Supabase PostgreSQL)]
    API --> Storage[Private receipt storage]
    API --> Model[Ollama assistant]
    API --> Queue[Redis insight queue]
    Queue --> Worker[BullMQ insight worker]
    Worker --> Model
    Worker --> DB
```

Transactions drive cash balances, budgets, and reports. Trades affect brokerage cash and holdings. Loan repayments update the debt and its linked cash entry. Goals and sinking funds reserve existing cash, and forecasts model possible changes without posting them.

## Financial Record & AI Draft Workflow

```mermaid
sequenceDiagram
    actor User
    participant UI as Dashboard
    participant API as Financial API
    participant AI as Local assistant
    participant DB as PostgreSQL
    User->>UI: Upload a receipt
    UI->>API: Request extraction
    API->>AI: Extract draft fields
    AI-->>API: Structured draft
    API-->>UI: Return draft for review
    User->>UI: Check fields and confirm
    UI->>API: Submit confirmed transaction
    API->>DB: Write user-scoped record
    API-->>UI: Return result and refresh views
```

The draft workflow keeps extraction, review, and posting as separate steps. See [AI assistant and receipt storage](https://github.com/Maull09/finance-tracker/blob/main/docs/ai-assistant.md).

## Engineering Decisions

- Financial APIs verify identity and use user-scoped queries backed by PostgreSQL ownership policies.
- Receipt extraction and chat prepare drafts. Posting a financial change requires a separate user confirmation.
- PostgreSQL stores financial records. The optional Redis read cache and BullMQ insight queue have separate responsibilities.
- Native asset quantities and reference valuations are stored separately. This preserves the original balance when prices move.

See [data and migration rules](https://github.com/Maull09/finance-tracker/blob/main/docs/database-migrations.md) and [gold and FX valuation](https://github.com/Maull09/finance-tracker/blob/main/docs/gold-foreign-currency.md).

## Performance & Evaluation

The recorded demo exercises purchases, category budgets, savings allocation, AI explanations, and net worth with fictional data. Its sample values describe a functional walkthrough. The reviewed sources do not report a throughput or latency benchmark.

## Technology Stack

The app uses Next.js 16, React 19, and TypeScript, with Tailwind CSS, Radix UI, and Recharts for the interface. Financial records live in PostgreSQL on Supabase, accessed through Drizzle ORM. Vitest 5 covers calculations, validation, components, and APIs.

Chat and receipt extraction use Ollama through LangChain and LangGraph. Automatic insights run through BullMQ and a separate Redis queue. Financial-read caching uses its own Redis service. PostgreSQL remains the source of truth.

| Layer | Responsibility |
| --- | --- |
| Next.js / React | Public landing and auth pages, private dashboard, forms, charts, navigation, and localization. |
| Next.js APIs | Identity verification, input validation, financial calculations, and explicit write operations. |
| PostgreSQL / Drizzle | Financial records, ownership policies, protected histories, AI conversations, and drafts. |
| Supabase Auth / Storage | Email confirmation and cookie sessions, plus private receipt images. |
| Ollama / LangChain / LangGraph | Tool-selected chat context, receipt extraction, draft decisions, and financial explanations. |
| Redis / BullMQ worker | Optional financial-read cache and a separate persistent queue for automatic insights. |

## Getting Started

```sh
git clone https://github.com/Maull09/finance-tracker.git
cd finance-tracker
```

You need Node.js 22.12+ (22.x) or Node.js 24.x, npm, and a Supabase project.

1. Install dependencies.

   ```bash
   npm ci
   ```

2. Configure `.env` using the [environment guide](https://github.com/Maull09/finance-tracker/blob/main/docs/development.md#environment). Follow the [database setup guide](https://github.com/Maull09/finance-tracker/blob/main/docs/database-migrations.md) and [authentication guide](https://github.com/Maull09/finance-tracker/blob/main/docs/authentication.md) before starting the app. These cover schema setup, email confirmation, and existing-data ownership.
3. Start the development server.

   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000), create an account, and sign in. Start by adding an account and its opening balance, then record income, expenses, or transfers. Quick guide in the header explains the main workflows.

| Optional feature | Setup guide |
| --- | --- |
| AI chat and receipt drafts | [Configure Ollama and private receipt storage](https://github.com/Maull09/finance-tracker/blob/main/docs/ai-assistant.md). |
| Automatic page insights | [Run the Redis queue and insight worker](https://github.com/Maull09/finance-tracker/blob/main/docs/development.md#automatic-ai-insight-worker). |
| Financial-read cache | [Configure the separate cache Redis service](https://github.com/Maull09/finance-tracker/blob/main/docs/development.md#local-redis-cache). |
| Daily stock prices | [Configure Yahoo Finance updates and scheduling](https://github.com/Maull09/finance-tracker/blob/main/docs/investments-and-planning.md#configure-daily-prices). |

## Repository Structure

```text
src/app/          Next.js pages and API routes
src/components/   User interface components
src/db/           Drizzle database connection and schema
src/lib/          Financial calculations, validation, and shared types
src/lib/ai/       Model access, tools, drafts, and queued insight contracts
src/lib/server/   User-scoped financial queries
drizzle/          Database migrations
scripts/          Migration runner, schema checks, and insight worker
tests/            Unit, component, API, and optional integration tests
docs/             Focused setup and development documentation
docs/images/      Product screenshots
docs/media/       MP4 demo and animated GIF
```

## Testing & Validation

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server. |
| `npm run build` | Build the production application. |
| `npm run start` | Run the production build. |
| `npm run lint` | Run the configured ESLint checks. |
| `npx tsc --noEmit` | Check TypeScript without emitting application files. |
| `npm test` | Run calculation, validation, localization, and request-feedback tests. |

Database and worker commands are documented in the [development guide](https://github.com/Maull09/finance-tracker/blob/main/docs/development.md#commands).

[GitHub Actions](https://github.com/Maull09/finance-tracker/blob/main/.github/workflows/ci.yml) runs the install, lint, TypeScript check, Vitest suite, and production build on pushes and pull requests. The build receives placeholder service configuration in CI.

## Limitations

- Records are entered manually, through reviewed AI drafts, or through guarded recurring recording. Bank synchronization and automatic transaction imports are outside the current product.
- Market values use completed daily closes, not live trading quotes. Provider failures and missing prices are visible. A known net-worth subtotal can be incomplete.
- AI explanations and receipt extraction can be incorrect. Review the records and draft fields. Financial calculations and explicit confirmation remain application responsibilities.
- Financial health uses a heuristic score and visible formulas. Missing data can leave components unavailable, and the current month remains provisional.

For setup and operations, see the [development guide](https://github.com/Maull09/finance-tracker/blob/main/docs/development.md). The [usability guide](https://github.com/Maull09/finance-tracker/blob/main/docs/usability.md) documents edit/delete behavior, protected histories, and form feedback.

Gold and FX references are estimates. Missing references can leave the net-worth total incomplete.

## Technical Documentation

- [Development and optional services](https://github.com/Maull09/finance-tracker/blob/main/docs/development.md)
- [Database migrations](https://github.com/Maull09/finance-tracker/blob/main/docs/database-migrations.md)
- [Auth and record ownership](https://github.com/Maull09/finance-tracker/blob/main/docs/authentication.md)
- [Investments and planning](https://github.com/Maull09/finance-tracker/blob/main/docs/investments-and-planning.md)
- [Gold and foreign-currency balances](https://github.com/Maull09/finance-tracker/blob/main/docs/gold-foreign-currency.md)

## Contributions

Maull09 [implemented decimal monetary values across finance workflows](https://github.com/Maull09/finance-tracker/commit/1f31ea7), [added native gold and foreign-currency holdings](https://github.com/Maull09/finance-tracker/commit/0cceeca), and [extended holdings and reference rates to Thai baht](https://github.com/Maull09/finance-tracker/commit/6e429ce).

## License

The source is publicly viewable. This repository does not declare a project-wide open-source license. The bundled Geist font is covered by its [own license notice](src/assets/fonts/Geist-LICENSE.txt).

## Author

**Mohamad Maulana Firdaus Ramadhan**

[Portfolio](https://maulanafirdaus.tech) · [GitHub](https://github.com/Maull09) · [LinkedIn](https://id.linkedin.com/in/mohamad-maulana-firdaus-ramadhan)
