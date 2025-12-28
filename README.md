# Feature Flags Manager

A "production-like" mini-application to manage feature flags, including a Backend API (Node.js/Fastify) and a Frontend Dashboard (React/Vite).

## 🚀 Overview

This project allows product teams to create feature flags, manage their rollout percentage, and toggle them on/off. It includes a deterministic evaluation engine to ensure consistent user experiences.

### Features
- **CRUD Operations**: Create, Read, Update, Delete flags.
- **Rollout Control**: Percentage-based rollout (0-100%).
- **Deterministic Evaluation**: Uses MurmurHash to ensure the same user always gets the same result for a given flag.
- **Optimistic UI**: Frontend updates immediately for better UX.
- **Audit/Events**: Internal event bus to tracking flag changes (simulating an event-driven architecture).

## 🏗 Architecture Decisions

### SPA (Single Page Application) vs SSR (Server-Side Rendering)

**Choice: SPA (React + Vite)**

For this specific use case (an internal admin dashboard), **SPA** is the superior choice because:
1.  **Interactivity**: Admin dashboards are highly interactive. SPA provides a smoother, app-like experience without full page reloads.
2.  **Cost/Complexity**: SSR (like Next.js) adds complexity (Node server for frontend) and isn't necessary for SEO, as this is an internal tool behind auth (theoretically).
3.  **Decoupling**: Keeps the frontend completely static and decoupled from the backend, allowing independent deployment (e.g., frontend to S3/CDN, backend to a container).

### Database
- **SQLite** is used for simplicity and ease of local setup.
- **Prisma** ORM is used to allow easy switching to PostgreSQL or MySQL in a real production environment.

## 🛠 Tech Stack

- **Backend**: Node.js, Fastify, TypeScript, Prisma, Zod, Vitest.
- **Frontend**: React, TypeScript, Vite, TanStack Query, Axios.
- **Infra**: Docker, Docker Compose.

## 🏃‍♂️ How to Run

### Option 1: Docker Compose (Recommended)
Requires Docker installed.

```bash
docker-compose up --build
```
- Frontend: http://localhost:80
- Backend: http://localhost:3000

### Option 2: Local Development
Requires Node.js 18+.

**Backend:**
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 🔌 API Endpoints

- `GET /flags`: List all flags.
- `POST /flags`: Create a new flag.
- `GET /flags/:id`: Get flag details.
- `PATCH /flags/:id`: Update flag.
- `DELETE /flags/:id`: Delete flag.
- `GET /evaluate?key=...&userId=...`: Check if a flag is active for a user.

## 🧪 Testing

The backend includes integration tests using Vitest and Supertest.

```bash
cd backend
npm test
```

# mini-app
