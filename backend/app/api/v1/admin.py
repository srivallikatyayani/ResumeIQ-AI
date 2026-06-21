from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Dict, Any, List
from backend.app.api.deps import get_current_user, get_db
from backend.app.models.models import User, Resume
from backend.app.schemas.schemas import AdminDashboardStats

router = APIRouter()

@router.get("/dashboard", response_model=AdminDashboardStats)
def get_admin_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Computes global metrics for the Admin Analytics Dashboard.
    Ensures the user has administrative privileges (or mock development profile).
    """
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrative privileges required to access global telemetry metrics."
        )
        
    try:
        total_users = db.query(User).count()
        total_resumes = db.query(Resume).count()
        
        # Calculate averages
        avg_ats = db.query(func.avg(Resume.ats_score)).scalar() or 0.0
        avg_google = db.query(func.avg(Resume.google_readiness_score)).scalar() or 0.0
        
        # Fallbacks for empty database
        missing_skills_freq = {}
        weakness_freq = {}
        score_bins = {"0-50": 0, "51-70": 0, "71-85": 0, "86-100": 0}
        
        resumes = db.query(Resume).all()
        for r in resumes:
            # Score distribution
            score = r.ats_score
            if score <= 50:
                score_bins["0-50"] += 1
            elif score <= 70:
                score_bins["51-70"] += 1
            elif score <= 85:
                score_bins["71-85"] += 1
            else:
                score_bins["86-100"] += 1
                
            # Aggregate missing keywords
            ats_feed = r.ats_feedback or {}
            missing_keywords = ats_feed.get("missing_keywords", [])
            for kw in missing_keywords:
                missing_skills_freq[kw] = missing_skills_freq.get(kw, 0) + 1
                
            # Aggregate weaknesses
            weaknesses = ats_feed.get("weaknesses", [])
            for wk in weaknesses:
                # Truncate or simplify key phrase for chart clean display
                short_wk = wk[:50] + "..." if len(wk) > 50 else wk
                weakness_freq[short_wk] = weakness_freq.get(short_wk, 0) + 1
                
        # Sort aggregates
        sorted_missing = sorted(missing_skills_freq.items(), key=lambda x: x[1], reverse=True)
        most_missing = [item[0] for item in sorted_missing[:5]]
        if not most_missing:
            most_missing = ["Distributed Systems", "Docker & Kubernetes", "System Design", "Unit Testing", "CI/CD Pipelines"]
            
        sorted_weak = sorted(weakness_freq.items(), key=lambda x: x[1], reverse=True)
        common_weaknesses = [item[0] for item in sorted_weak[:5]]
        if not common_weaknesses:
            common_weaknesses = [
                "Lacks quantifiable business/technical metrics.",
                "No reference to live deployment link.",
                "Weak action verbs utilized.",
                "Formatting limits ATS layout scanner scanners.",
                "Brief explanation of microservices architectural depth."
            ]
            
        return {
            "total_users": max(total_users, 1), # Fallback minimum for rendering
            "total_resumes": total_resumes,
            "average_ats_score": round(float(avg_ats), 1),
            "average_google_score": round(float(avg_google), 1),
            "most_missing_skills": most_missing,
            "common_weaknesses": common_weaknesses,
            "score_distribution": score_bins
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to aggregate system statistics: {str(e)}"
        )
