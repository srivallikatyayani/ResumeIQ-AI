from fastapi import APIRouter
from backend.app.api.v1 import resume, chat, integrations, admin

api_router = APIRouter()

# Register sub-routers
api_router.include_router(resume.router, prefix="/resume", tags=["Resumes"])
api_router.include_router(chat.router, prefix="/chat", tags=["AI Mentor Chat"])
api_router.include_router(integrations.router, prefix="/integrations", tags=["Profile Integrations"])
api_router.include_router(admin.router, prefix="/admin", tags=["Admin Dashboards"])
