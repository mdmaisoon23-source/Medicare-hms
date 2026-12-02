from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routers.auth import router as auth_router
from app.api.routers.patients import router as patients_router
from app.api.routers.appointments import router as appointments_router
from app.api.routers.consultations import router as consultations_router
from app.api.routers.pharmacy import router as pharmacy_router
from app.api.routers.lab import router as lab_router
from app.api.routers.billing import router as billing_router

from app.core.config import settings
from app.middleware.audit_log import AuditLogMiddleware
from app.middleware.tenant_scope import TenantScopeMiddleware

app = FastAPI(title="MediCare HMS API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in settings.BACKEND_CORS_ORIGINS.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(TenantScopeMiddleware)
app.add_middleware(AuditLogMiddleware)

app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(patients_router, prefix="/patients", tags=["patients"])
app.include_router(appointments_router, prefix="/appointments", tags=["appointments"])
app.include_router(consultations_router, prefix="/consultations", tags=["consultations"])
app.include_router(pharmacy_router, prefix="/pharmacy", tags=["pharmacy"])
app.include_router(lab_router, prefix="/lab", tags=["lab"])
app.include_router(billing_router, prefix="/billing", tags=["billing"])


@app.get("/health")
def health():
    return {"status": "ok"}
