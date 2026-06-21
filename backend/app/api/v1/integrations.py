from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.app.api.deps import get_current_user, get_db
from backend.app.models.models import User, ProfileAnalysis
from backend.app.schemas.schemas import ProfileAnalysisCreate, ProfileAnalysisResponse
from backend.app.services.scrapers import ProfileScraperService

router = APIRouter()

@router.post("/analyze", response_model=ProfileAnalysisResponse, status_code=status.HTTP_201_CREATED)
def analyze_social_profile(
    payload: ProfileAnalysisCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Scrapes external developer profiles (GitHub repositories or LeetCode problem trackers)
    and stores structural assessment metrics.
    """
    platform = payload.platform.lower()
    if platform not in ["github", "leetcode"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported integration platform. Must be 'github' or 'leetcode'."
        )
        
    try:
        # 1. Scrape profile details
        if platform == "github":
            analysis_data = ProfileScraperService.analyze_github(payload.username)
        else:
            analysis_data = ProfileScraperService.analyze_leetcode(payload.username)
            
        # 2. Check if this profile evaluation was already created (update or insert)
        existing = db.query(ProfileAnalysis).filter(
            ProfileAnalysis.user_id == current_user.id,
            ProfileAnalysis.platform == platform,
            ProfileAnalysis.username == payload.username
        ).first()
        
        if existing:
            existing.analysis_data = analysis_data
            db.commit()
            db.refresh(existing)
            return existing
            
        # Add new profile log
        new_analysis = ProfileAnalysis(
            user_id=current_user.id,
            platform=platform,
            username=payload.username,
            analysis_data=analysis_data
        )
        db.add(new_analysis)
        db.commit()
        db.refresh(new_analysis)
        
        return new_analysis
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"External profile processing failed: {str(e)}"
        )

@router.get("", response_model=List[ProfileAnalysisResponse])
def list_profile_analyses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns lists of developer profiles audited by the current candidate profile.
    """
    analyses = db.query(ProfileAnalysis).filter(ProfileAnalysis.user_id == current_user.id).all()
    return analyses
