# MediCare HMS

Complete Hospital Management System — multi-portal monorepo.

## Stack
- **Frontend**: React + TypeScript + Tailwind (six portals)
- **Backend**: Python + FastAPI + SQLAlchemy + Alembic
- **Database**: PostgreSQL
- **Tests**: Pytest + Playwright
- **Shared packages**: ui, api-client, auth, types

## Portals
| Portal | Port | Purpose |
|--------|------|---------|
| Admin | 3001 | Staff, doctors, departments, revenue reports, audit log |
| Reception | 3002 | Patient registration (UHID), appointments, token queue, billing |
| Doctor | 3003 | Patient queue, history, vitals, diagnosis, notes, e-prescription, lab orders |
| Pharmacy | 3004 | Medicine master, batches, inventory, suppliers, POs, dispensing, returns, alerts |
| Lab | 3005 | Test catalog, orders, sample tracking, result entry, reports |
| Patient Portal | 3006 | Book appointments, view prescriptions, reports, bills |

## Quick Start

### 1. Database
```bash
cd medi-care-hms
docker-compose up -d postgres
```

### 2. Backend
```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and SECRET_KEY
pip install -r pyproject.toml  # or use poetry/uv
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

### 3. Seed demo data
```bash
cd backend
python scripts/seed.py
```

### 4. Frontend (each portal)
```bash
cd apps/<portal>
npm install  # or pnpm install
npm run dev
```

### 5. Run tests
```bash
# Backend
cd backend
pytest

# Frontend (Playwright)
cd apps/<portal>
npx playwright test
```

## Demo Logins (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@medicare.com | Admin123! |
| Receptionist | reception@medicare.com | Reception123! |
| Doctor | doctor@medicare.com | Doctor123! |
| Nurse | nurse@medicare.com | Nurse123! |
| Pharmacist | pharmacist@medicare.com | Pharmacist123! |
| Lab Technician | lab@medicare.com | Lab123! |
| Patient | patient@medicare.com | Patient123! |
