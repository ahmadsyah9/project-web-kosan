# Project Structure - Kosan H. Dadang

## Overview
Monorepo structure dengan Frontend (React) dan Backend (Express + Prisma) terpisah dengan jelas.

## Directory Structure

```
web-kosan/
├── frontend/                    # React Frontend Application
│   ├── src/
│   │   ├── pages/              # Page components
│   │   │   ├── LandingPage.tsx  # Public landing page (pink themed)
│   │   │   ├── Login.tsx        # Login page
│   │   │   ├── Register.tsx     # Registration page
│   │   │   ├── admin/           # Admin pages
│   │   │   │   ├── DashboardAdmin.tsx
│   │   │   │   ├── DataPenyewa.tsx
│   │   │   │   ├── DataKamar.tsx
│   │   │   │   ├── Pembayaran.tsx
│   │   │   │   ├── Laporan.tsx
│   │   │   │   └── BookingApprovalDashboard.tsx
│   │   │   └── user/            # User/Tenant pages
│   │   │       ├── DashboardPenyewa.tsx
│   │   │       ├── ProfilSaya.tsx
│   │   │       ├── EditProfile.tsx
│   │   │       ├── BookingWizard.tsx
│   │   │       ├── KamarSaya.tsx
│   │   │       ├── Tagihan.tsx
│   │   │       ├── RiwayatPembayaran.tsx
│   │   │       └── LaporanMasalah.tsx
│   │   ├── components/          # Reusable components
│   │   ├── services/            # API calls
│   │   ├── types/               # TypeScript types
│   │   ├── App.tsx              # Router setup
│   │   └── main.tsx
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── vite.config.js
│   ├── tsconfig.json
│   ├── index.html
│   └── dist/                    # Build output
│
├── backend/                     # Express + Prisma Backend API
│   ├── src/
│   │   ├── controllers/         # Route handlers
│   │   │   ├── userController.ts
│   │   │   ├── bookingController.ts
│   │   │   ├── kamarController.ts
│   │   │   └── sewaController.ts
│   │   ├── services/            # Business logic
│   │   │   ├── userService.ts
│   │   │   ├── bookingService.ts
│   │   │   ├── kamarService.ts
│   │   │   └── sewaService.ts
│   │   ├── routes/              # Express routes
│   │   │   └── v1/
│   │   │       ├── userRoutes.ts
│   │   │       ├── bookingRoutes.ts
│   │   │       ├── kamarRoutes.ts
│   │   │       └── sewaRoutes.ts
│   │   ├── middlewares/         # Express middlewares
│   │   │   ├── authMiddleware.ts
│   │   │   └── errorHandler.ts
│   │   ├── prisma/              # Database
│   │   │   ├── db.ts            # Prisma client
│   │   │   └── contract.prisma
│   │   ├── validators/          # Input validation
│   │   │   ├── userValidator.ts
│   │   │   ├── kamarValidator.ts
│   │   │   └── sewaValidator.ts
│   │   ├── types/               # TypeScript types
│   │   ├── utils/               # Utility functions
│   │   │   ├── jwt.ts
│   │   │   └── response.ts
│   │   ├── scripts/             # Database scripts
│   │   │   ├── seedAdmin.ts
│   │   │   └── seedKamar.ts
│   │   └── index.ts             # Express app entry point
│   ├── migrations/              # Prisma migrations
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── tsconfig.json
│   ├── prisma.config.ts
│   ├── .env                     # Environment variables (DO NOT COMMIT)
│   ├── .env.example             # Example env file
│   └── node_modules/
│
├── .claude/                     # Claude Code configuration
│   ├── launch.json              # Dev server config
│   └── projects/
│       └── C--Users-ASUS-web-kosan/
│           └── memory/          # Project memory
│
├── .git/                        # Git repository
├── .gitignore                   # Git ignore rules
│
├── README.md                    # Project README
├── FRONTEND_REDESIGN.md         # Frontend design documentation
├── BACKEND_PLAN.md              # Backend implementation plan
├── API_ENDPOINTS.md             # API documentation
├── IMPLEMENTATION.md            # Implementation details
├── TESTING.md                   # Testing documentation
├── PROJECT_STRUCTURE.md         # This file
│
└── pnpm-lock.yaml              # Workspace lock file (optional)
```

## Key Points

### Frontend (`/frontend`)
- **Framework**: React with TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router v6
- **Build Tool**: Vite
- **Package Manager**: pnpm
- **Design Theme**: Pink color scheme (minimalist & user-friendly)

### Backend (`/backend`)
- **Framework**: Express.js (TypeScript)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT tokens
- **Validation**: Zod schemas
- **Package Manager**: pnpm

### Configuration Files
- `frontend/package.json` - Frontend dependencies
- `backend/package.json` - Backend dependencies
- `frontend/vite.config.js` - Vite configuration
- `backend/prisma.config.ts` - Prisma configuration
- `backend/.env` - Backend environment variables
- `.claude/launch.json` - Dev server launch config

## Important Notes

### Environment Variables
- Backend: `backend/.env` contains database URL and secrets
  - **DO NOT COMMIT** this file
  - Use `.env.example` as template
  - Set `DATABASE_URL` for Prisma connection

### Database
- Located in `backend/migrations/`
- Run migrations: `cd backend && npm run migrate`
- Seed database: `cd backend && npm run seed:admin`

### Development

**Frontend**:
```bash
cd frontend
npm install
npm run dev
```

**Backend**:
```bash
cd backend
npm install
npm run dev
```

### Deployment
- Frontend builds to `frontend/dist/`
- Backend runs on Node.js with Express
- Database: PostgreSQL (managed separately)

## Git Commits
- Main branch: production-ready code
- Current branch: `restructure` - consolidation of project structure
- Recent commits:
  - Landing page redesign with pink theme
  - Frontend UI redesign documentation
  - Project structure consolidation (api/ → backend/)

## Status
✅ Frontend: Fully redesigned with pink theme
✅ Backend: Structure consolidated and clean
✅ Project: Ready for integration testing
