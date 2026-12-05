from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routers.auth import router as auth_router
from app.api.routers.patients import router as patients_router
from app.api.routers.appointments import router as appointments_router
from app.api.routers.consultations import router as consultations_router
from app.api.routers.pharmacy import router as pharmacy_router
from app.api.routers.lab import router as lab_router
from app.api.routers.billing import router as billing_router
from app.api.routers.admissions import router as admissions_router
from app.api.routers.hospitals import router as hospitals_router
from app.api.routers.users import router as users_router
from app.api.routers.audit import router as audit_router
from app.api.routers.department import router as department_router
from app.api.routers.branding import router as branding_router
from app.api.routers.platform import router as platform_router
from app.core.config import settings

app = FastAPI(title=settings.API_TITLE, version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth", tags=["auth"])
app.include_router(hospitals_router, prefix="/hospitals", tags=["hospitals"])
app.include_router(users_router, prefix="/users", tags=["users"])
app.include_router(patients_router, prefix="/patients", tags=["patients"])
app.include_router(appointments_router, prefix="/appointments", tags=["appointments"])
app.include_router(consultations_router, prefix="/consultations", tags=["consultations"])
app.include_router(pharmacy_router, prefix="/pharmacy", tags=["pharmacy"])
app.include_router(lab_router, prefix="/lab", tags=["lab"])
app.include_router(billing_router, prefix="/billing", tags=["billing"])
app.include_router(admissions_router, prefix="/admissions", tags=["admissions"])
app.include_router(audit_router, prefix="/audit", tags=["audit"])
app.include_router(department_router, prefix="/departments", tags=["departments"])
app.include_router(branding_router, tags=["branding"])
app.include_router(platform_router, prefix="/platform", tags=["platform"])


@app.get("/health")
def health():
    return {"status": "ok"}
