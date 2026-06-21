import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List
from backend.app.api.deps import get_current_user, get_db
from backend.app.core.config import settings
from backend.app.models.models import User, Resume
from backend.app.schemas.schemas import ResumeResponse, ResumeListResponse
from backend.app.services.parser import ResumeParser
from backend.app.services.storage import StorageService
from backend.app.services.ai_service import AIService

router = APIRouter()

@router.post("/upload", response_model=ResumeResponse, status_code=status.HTTP_201_CREATED)
async def upload_resume(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Uploads a resume file, parses text, analyzes content via AI models, and saves the detailed reports.
    """
    # Verify file formats
    filename = file.filename or "resume.pdf"
    if not (filename.lower().endswith(".pdf") or filename.lower().endswith(".docx")):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported format. Only PDF and DOCX files are allowed."
        )
        
    try:
        # Read content bytes
        file_bytes = await file.read()
        
        # 1. Parse text from files
        extracted_text = ResumeParser.parse_file(filename, file_bytes)
        if not extracted_text.strip():
            raise ValueError("No text could be extracted from the file. Verify formatting.")
            
        # 2. Upload file to storage (local fallback or Supabase)
        file_url = StorageService.save_file(filename, file_bytes)
        
        # 3. Analyze content with LLM/Heuristics
        analysis = AIService.analyze_resume(extracted_text)
        
        # Create Resume database object
        new_resume = Resume(
            user_id=current_user.id,
            file_name=filename,
            file_url=file_url,
            parsed_json={
                "name": analysis.get("name", "Unknown Candidate"),
                "email": analysis.get("email", "candidate@example.com"),
                "phone": analysis.get("phone", ""),
                "education": analysis.get("education", []),
                "experience": analysis.get("experience", []),
                "projects": analysis.get("projects", []),
                "skills": analysis.get("skills", [])
            },
            ats_score=analysis.get("ats_score", 0),
            ats_feedback=analysis.get("ats_feedback", {}),
            sde_readiness_score=analysis.get("sde_readiness_score", 0),
            google_readiness_score=analysis.get("google_readiness_score", 0),
            google_feedback=analysis.get("google_feedback", {}),
            project_score=analysis.get("project_score", 0),
            project_feedback=analysis.get("project_feedback", []),
            skills_assessment=analysis.get("skills_assessment", {}),
            achievements_feedback=analysis.get("achievements_feedback", []),
            interview_readiness=analysis.get("interview_readiness", {}),
            roadmap=analysis.get("roadmap", {}),
            rewritten_resume=analysis.get("rewritten_resume", {})
        )
        
        db.add(new_resume)
        db.commit()
        db.refresh(new_resume)
        
        return new_resume
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis engine processing failed: {str(e)}"
        )

@router.get("", response_model=List[ResumeListResponse])
def list_resumes(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns lists of candidate resumes processed by the current user profile.
    """
    resumes = db.query(Resume).filter(Resume.user_id == current_user.id).order_by(Resume.created_at.desc()).all()
    return resumes

@router.get("/{resume_id}", response_model=ResumeResponse)
def get_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Fetches the full resume structure, score metrics, assessments, and AI recommendations.
    """
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Requested resume audit not found."
        )
    return resume

@router.delete("/{resume_id}", status_code=status.HTTP_200_OK)
def delete_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Removes a resume audit and its related records.
    """
    resume = db.query(Resume).filter(Resume.id == resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume not found or access unauthorized."
        )
    db.delete(resume)
    db.commit()
    return {"message": "Resume audit record deleted successfully."}

@router.get("/download/{filename}")
def download_local_resume(filename: str):
    """
    Streams local file contents directly back to user downloads for offline viewing.
    """
    local_path = os.path.join(settings.LOCAL_STORAGE_DIR, filename)
    if not os.path.exists(local_path):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Physical resume file could not be found."
        )
    return FileResponse(local_path, media_type="application/octet-stream", filename=filename)
