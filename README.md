
# NextRoleHQ

<p align="center">
  A modern career management workspace for your job search.
</p>

<p align="center">
  Organize applications, track recruitment progress, and understand your job search through a customizable Kanban board and analytics dashboard.
</p>

---

## Overview

NextRoleHQ is a full-stack job application tracking platform designed to help job seekers manage the entire recruitment journey from one centralized workspace.

Instead of maintaining scattered spreadsheets and notes, users can organize opportunities, monitor application stages, maintain detailed records, and review their job search activity through dedicated analytics.

The application combines a responsive interface with server-side data management, authenticated user accounts, and a MongoDB-backed persistence layer.

## Features

### Application Management

- Create, edit, and permanently delete job applications.
- Maintain company names, job titles, locations, salaries, descriptions, URLs, tags, and personal notes.
- Track application dates and recent updates.
- Search applications across relevant fields.
- Filter applications by multiple recruitment stages.
- Sort applications using different criteria.
- Update application stages directly from the applications table.

### Customizable Kanban Board

- Organize applications using customizable columns.
- Drag and drop applications between recruitment stages.
- Move applications through the card actions menu.
- Support keyboard-accessible drag-and-drop interactions.
- Persist application positions and column assignments.
- Maintain a visual overview of the recruitment pipeline.

### Analytics Dashboard

- Monitor total applications.
- Track recently added and updated applications.
- Visualize application activity over time.
- Understand application distribution across pipeline stages.
- Identify frequently targeted job locations.
- Review recently updated opportunities.

### Authentication and Account Management

- Authentication powered by Better Auth.
- User-specific application and workspace data.
- Automatic workspace initialization during registration.
- Update account profile information.
- Change account passwords.
- Revoke other active sessions after password changes.

### User Experience

- Premium, responsive interface.
- Persistent light and dark themes.
- Mobile-friendly navigation.
- Accessible keyboard interactions.
- Consistent dashboard experience across devices.
- Dedicated applications, analytics, and settings sections.

## Screenshots

### Landing Page

![NextRoleHQ Landing Page](public/screenshots/landing-page.png)

### Application Management

NextRoleHQ provides theme-aware screenshots of its core workspace.

| Feature | Light Mode | Dark Mode |
|---|---|---|
| Application Overview | ![Overview Light](public/hero-images/hero1-light.png) | ![Overview Dark](public/hero-images/hero1-dark.png) |
| Career Analytics | ![Analytics Light](public/hero-images/hero2-light.png) | ![Analytics Dark](public/hero-images/hero2-dark.png) |
| Kanban Board | ![Kanban Light](public/hero-images/hero3-light.png) | ![Kanban Dark](public/hero-images/hero3-dark.png) |

## Technology Stack

| Category | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| UI Library | React 19 |
| Styling | Tailwind CSS 4 |
| Components | shadcn/ui, Base UI |
| Icons | Lucide React |
| Authentication | Better Auth |
| Database | MongoDB |
| ODM | Mongoose |
| Drag and Drop | dnd-kit |
| Charts | Recharts |
| Validation | Zod |
| Unit and Integration Testing | Vitest |
| End-to-End Testing | Playwright |
| Package Manager | pnpm |
| Deployment | Vercel / Docker |

## Architecture

NextRoleHQ uses the Next.js App Router and follows a server/client component architecture.

Server-side modules handle authentication, database access, data retrieval, and mutations. Client components provide interactive functionality such as Kanban interactions, application management, charts, and theme controls.

### Application architecture

```text
NextRoleHQ
│
├── App Router
│   ├── Landing Page
│   ├── Authentication
│   │   ├── Sign In
│   │   └── Sign Up
│   │
│   └── Dashboard
│       ├── Overview
│       ├── Applications
│       ├── Analytics
│       └── Settings
│
├── Components
│   ├── Application Management
│   ├── Kanban Board
│   ├── Analytics
│   ├── Settings
│   └── Shared UI
│
├── Server Actions
│   ├── Job Applications
│   ├── Columns
│   └── Board Operations
│
├── Authentication
│   └── Better Auth
│
├── Data Layer
│   ├── MongoDB Connection
│   ├── Mongoose Models
│   └── Database Operations
│
└── Validation
    └── Zod Schemas
```

### Data Management

The application uses MongoDB with Mongoose for persistent data storage.

Job applications are associated with their respective columns and boards. User-specific database queries ensure that workspace data is scoped to the authenticated account.

Server-side mutations handle application creation, editing, deletion, and movement between columns.

Database transactions are used for operations that require coordinated updates across related records, including application movement and ordering. Column ordering is protected through locking mechanisms to improve consistency during concurrent operations.

### Authentication

Better Auth manages authentication and session handling.

Registration automatically initializes a user's workspace. Protected dashboard routes require an authenticated session, while server-side operations enforce ownership before modifying application data.

## Getting Started

### Prerequisites

Ensure the following are installed:

- Node.js
- pnpm 12.11.2
- MongoDB (local installation or MongoDB Atlas)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/rjdev03/Job-Application-Tracker.git

cd Job-Application-Tracker
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Configure environment variables

Create a local environment file:

```bash
cp .env.example .env.local
```

Configure the following variables in `.env.local`:

```env
# MongoDB
MONGODB_URI="your_mongodb_connection_string"
MONGODB_DB_NAME="kanban"

# Better Auth
BETTER_AUTH_SECRET="your_secure_random_secret"
BETTER_AUTH_URL="http://localhost:3000"
```

Generate a cryptographically secure secret for `BETTER_AUTH_SECRET`.

Keep `.env.local` out of version control. Never commit database credentials, authentication secrets, or other private environment configuration.

### 4. Start the development server

```bash
pnpm dev
```

Open:

```text
http://localhost:3000
```

## Available Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Start the development server |
| `pnpm build` | Create an optimized production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint |
| `pnpm test` | Run unit tests |
| `pnpm test:watch` | Run unit tests in watch mode |
| `pnpm test:integration` | Run integration tests |
| `pnpm test:e2e` | Run Playwright end-to-end tests |
| `pnpm test:e2e:ui` | Run Playwright in UI mode |
| `pnpm seed:jobs` | Seed sample job application data |

## Testing

NextRoleHQ uses a multi-layer testing strategy to verify validation logic, database behavior, concurrency handling, and critical user workflows.

### Unit Tests

Unit tests verify validation schemas and application-level input constraints.

```bash
pnpm test
```

### Integration Tests

Integration tests verify database operations, application behavior, and concurrency scenarios against a separate MongoDB test database.

Configure `.env.test`:

```env
MONGODB_URI="your_test_mongodb_connection_string"
MONGODB_DB_NAME="kanban_test"

BETTER_AUTH_SECRET="your_test_secret"
BETTER_AUTH_URL="http://localhost:3000"
```

Run:

```bash
pnpm test:integration
```

The integration test configuration validates the database name and refuses to connect unless it is `kanban_test`.

Use a dedicated test database. Never point integration tests at production data.

### End-to-End Tests

Playwright tests cover the critical user journeys:

- Landing page access
- Authentication and route protection
- Registration and workspace initialization
- Sign-in and sign-out
- Application creation and persistence
- Application editing and persistence
- Moving applications between columns
- Permanent application deletion

Install the Playwright Chromium browser:

```bash
pnpm exec playwright install chromium
```

Run the end-to-end suite:

```bash
pnpm test:e2e
```

### Latest Verification Results

The current automated test baseline:

| Test Suite | Result |
|---|---:|
| Unit Tests | 31 passed |
| Integration Tests | 18 passed |
| End-to-End Tests | 8 passed |
| **Total** | **57 passed** |

The production build, TypeScript compilation, and ESLint checks have also passed.

### Production Verification

Run the following before releasing changes:

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm test:integration
pnpm test:e2e
pnpm build
```

## Deployment

NextRoleHQ supports deployment to Next.js-compatible hosting platforms and Docker-based environments.

### Vercel

1. Import the GitHub repository into Vercel.
2. Configure the required environment variables.
3. Connect a production MongoDB database.
4. Set `BETTER_AUTH_URL` to the production application URL.
5. Configure a secure `BETTER_AUTH_SECRET`.
6. Deploy the application.

Ensure that the production MongoDB instance is accessible from the deployment environment.

### Docker

The repository includes Docker-based production infrastructure, including a standalone Next.js build and Docker Compose configuration.

Use the repository's Compose configuration to build and run the application.

Ensure the container environment has the required MongoDB connection and Better Auth configuration.

## Security Considerations

Security and data integrity are considered throughout the application architecture.

- Better Auth handles authentication and session management.
- Protected routes require authenticated sessions.
- Database operations enforce user ownership.
- Server-side mutations validate incoming data using Zod.
- Database transactions protect coordinated multi-record operations.
- Integration tests use a dedicated test database.
- Environment secrets are excluded from version control.

## Project Structure

```text
.
├── app/
│   ├── dashboard/
│   │   ├── analytics/
│   │   ├── applications/
│   │   ├── settings/
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── sign-in/
│   ├── sign-up/
│   ├── api/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   ├── analytics/
│   ├── applications/
│   ├── settings/
│   ├── ui/
│   ├── app-shell.tsx
│   ├── kanban-board.tsx
│   └── theme-provider.tsx
│
├── lib/
│   ├── actions/
│   ├── auth/
│   ├── models/
│   ├── validation/
│   └── hooks/
│
├── scripts/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── public/
├── package.json
└── README.md
```

## Project Status

NextRoleHQ is an actively developed personal portfolio project.

The core application workflows, authentication, analytics, account management, responsive interface, database operations, and automated testing are implemented.

The project is undergoing final release preparation and documentation improvements.

## License

This project is currently maintained as a personal portfolio project.
