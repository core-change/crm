# CoreChange CRM — CoreChangeCRM

A full-stack, multi-tenant Customer Relationship Management system built for CoreChange. Manages customers, projects, invoices, support tickets, leads, email/SMS campaigns, and activity logging.

**Production:** https://corechangecrm.corechange.se

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | .NET 8 ASP.NET Core Web API |
| Database | SQL Server (SQLEXPRESS) |
| ORM | Entity Framework Core 8 |
| Auth | JWT Bearer tokens |
| Frontend | React 19 + TypeScript |
| Build | Vite 6 |
| Styling | Tailwind CSS 3 |
| State | Zustand 5 |
| Routing | React Router v7 |

---

## Prerequisites

- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [SQL Server Express](https://www.microsoft.com/en-us/sql-server/sql-server-downloads) (or full SQL Server)
- [Node.js 20+](https://nodejs.org/) and npm
- [Visual Studio 2022](https://visualstudio.microsoft.com/) or [VS Code](https://code.visualstudio.com/) with C# extension

---

## Local Setup

### 1. Clone and open the project

```bash
git clone <repo-url>
cd CoreChangeCRM
```

### 2. Backend — configure the database

The default connection string targets `SHAHID\SQLEXPRESS`. Update it to match your SQL Server instance name.

Edit [CoreChangeCrm.Api/appsettings.json](CoreChangeCrm.Api/appsettings.json):

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=YOUR_PC\\SQLEXPRESS;Database=CoreChangeCrmDb;Trusted_Connection=True;TrustServerCertificate=True;Encrypt=False;MultipleActiveResultSets=true"
  }
}
```

### 3. Backend — apply migrations and seed data

In `appsettings.json` (or `appsettings.Development.json`), set:

```json
{
  "Startup": {
    "ApplyMigrations": true,
    "SeedDatabase": true
  }
}
```

Then run the API — migrations and seeding run automatically on startup.

Alternatively, run migrations manually via the CLI:

```bash
cd CoreChangeCrm.Api
dotnet ef database update
```

### 4. Run the backend

```bash
cd CoreChangeCrm.Api
dotnet run
```

API will be available at `http://localhost:5108`.  
Swagger UI: `http://localhost:5108/swagger`

### 5. Run the frontend

```bash
# From the repo root
npm install
npm run dev
```

Frontend will be available at `http://localhost:5173`.

---

## Default Credentials

After seeding the database, log in with:

| Field | Value |
|-------|-------|
| Email | (set by DatabaseSeeder — check `Data/DatabaseSeeder.cs`) |
| Password | (set by DatabaseSeeder — check `Data/DatabaseSeeder.cs`) |

---

## Project Structure

```
CoreChangeCRM/
├── CoreChangeCrm.Api/                  # .NET 8 backend
│   ├── Controllers/             # 14 API controllers
│   ├── Services/                # Business logic (interface + implementation pairs)
│   ├── Repositories/            # Data access layer
│   ├── Models/                  # EF Core entity models
│   ├── Data/
│   │   ├── AppDbContext.cs      # EF Core DbContext
│   │   └── DatabaseSeeder.cs   # Seed data for development
│   ├── Contracts/               # Request/response DTOs
│   ├── Common/                  # ApiResponse<T>, JwtOptions, ServiceResult<T>
│   ├── Migrations/              # EF Core migration history
│   └── appsettings.json         # Configuration
│
├── src/                         # React 19 TypeScript frontend
│   ├── pages/                   # Route-level page components
│   ├── modules/                 # Feature modules (one folder per CRM domain)
│   ├── components/              # Shared UI components
│   │   ├── auth/
│   │   ├── layout/
│   │   └── ui/
│   ├── services/                # API client and service layer
│   ├── store/                   # Zustand global state (app-store.ts)
│   ├── types/                   # TypeScript interfaces
│   ├── layouts/                 # Page layout shells
│   ├── router.tsx               # Route definitions (lazy-loaded)
│   └── main.tsx                 # App entry point
│
├── public/                      # Static assets
├── dist/                        # Built frontend output (git-ignored)
├── package.json                 # Frontend dependencies
├── vite.config.ts               # Vite build config
└── tailwind.config.ts           # Tailwind CSS config
```

---

## API Overview

All endpoints are prefixed with `/api/`. Authentication uses JWT Bearer tokens — include the token in the `Authorization: Bearer <token>` header.

| Controller | Endpoint prefix | Purpose |
|-----------|----------------|---------|
| Auth | `/api/auth` | Login, token management |
| Users | `/api/users` | User accounts and roles |
| Companies | `/api/companies` | Multi-tenant company management |
| Customers | `/api/customers` | Customer accounts |
| Projects | `/api/projects` | Project tracking |
| Tasks | `/api/tasks` | Task management |
| Tickets | `/api/tickets` | Support ticket system |
| Invoices | `/api/invoices` | Billing and invoicing |
| Leads | `/api/leads` | Sales pipeline |
| LeadStages | `/api/leadstages` | Pipeline stage configuration |
| Activities | `/api/activities` | Audit and activity log |
| WorkspaceSettings | `/api/workspacesettings` | Application configuration |
| Lookups | `/api/lookups` | Reference/lookup data |

Full interactive documentation is available via Swagger at `http://localhost:5108/swagger`.

---

## Key Features

### Customer Management
- Create and manage customer accounts with full contact details
- Technical and billing contact separation
- SMS gateway settings per customer
- License terms and payment term configuration
- Soft-delete support

### Project Tracking
- Link projects to customers
- Track progress, health status, and key dates
- Assign project owners
- Nested tasks and linked support tickets

### Support Tickets
- Issue type categorization and priority levels
- Status workflow (Open → In Progress → Resolved)
- Assignee management

### Invoicing
- Line-item invoices with status tracking (Draft / Pending / Paid / Overdue)
- Linked to customer accounts

### Leads & Sales Pipeline
- Lead stage progression with configurable stages
- Industry, source, and estimated value tracking
- Contact management per lead

### Email & SMS Campaigns
- Email campaign editor and management
- SMS campaign management

### Activity Log
- Audit trail of meetings, calls, and tasks
- Linked to customers and projects

### User & Role Management
- Role-based access control
- Multi-company user assignment

### Dashboard & Reports
- Unified dashboard view
- Reporting module

---

## Development Notes

### API Response Shape

All API responses follow a consistent wrapper:

```json
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}
```

### Frontend API Calls

The frontend calls the backend via service files in `src/services/`. The base URL is configured in `src/services/api.ts` (proxied to `http://localhost:5108` via Vite in development).

### Migrations

To add a new migration after changing a model:

```bash
cd CoreChangeCrm.Api
dotnet ef migrations add <MigrationName>
dotnet ef database update
```

### CORS

CORS is configured to allow:
- `http://localhost:5173` (Vite dev server)
- `http://localhost:4173` (Vite preview)
- `https://corechangecrm.corechange.se` (production)

---

## Environment Variables

The frontend reads from `.env` / `.env.development` files at the repo root. Backend configuration lives in `appsettings.json` and `appsettings.Development.json`.

Key backend configuration keys:

| Key | Purpose |
|-----|---------|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string |
| `Jwt:Key` | JWT signing key (min 32 chars) |
| `Jwt:Issuer` | JWT issuer identifier |
| `Jwt:Audience` | JWT audience identifier |
| `Jwt:ExpiryMinutes` | Token lifetime in minutes |
| `Startup:ApplyMigrations` | Auto-apply EF migrations on startup |
| `Startup:SeedDatabase` | Auto-seed reference data on startup |
