from pydantic import BaseModel, EmailStr
from typing import List, Dict, Any, Optional
from datetime import datetime

# --- User Schemas ---
class UserBase(BaseModel):
    email: EmailStr
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    role: str = "candidate"

class UserCreate(UserBase):
    id: str  # Clerk ID or mock user ID

class UserResponse(UserBase):
    id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# --- Resume Schemas ---
class EducationSchema(BaseModel):
    institution: str
    degree: str
    year: str

class ExperienceSchema(BaseModel):
    company: str
    role: str
    duration: str
    description: str

class ProjectSchema(BaseModel):
    name: str
    description: str

class ResumeParsedJson(BaseModel):
    name: str
    email: str
    phone: str
    education: List[EducationSchema]
    experience: List[ExperienceSchema]
    projects: List[ProjectSchema]
    skills: List[str]

class ATSFeedbackSchema(BaseModel):
    strengths: List[str]
    weaknesses: List[str]
    missing_keywords: List[str]

class GoogleFeedbackSchema(BaseModel):
    missing_areas: List[str]
    strengths: List[str]
    tips: List[str]

class ProjectFeedbackItem(BaseModel):
    name: str
    score: int
    strengths: List[str]
    weaknesses: List[str]

class SkillsAssessmentSchema(BaseModel):
    backend: int
    frontend: int
    ai_ml: int
    cloud: int
    database: int
    dsa: int

class AchievementFeedbackItem(BaseModel):
    before: str
    after: str
    reason: str

class InterviewReadinessSchema(BaseModel):
    resume_round: int
    online_assessment: int
    interview_round: int

class RoadmapSchema(BaseModel):
    day_30: List[str]
    day_60: List[str]
    day_90: List[str]

class RewrittenResumeSchema(BaseModel):
    summary: str
    experience: List[Dict[str, Any]]
    projects: List[Dict[str, Any]]
    skills: str

class ResumeResponse(BaseModel):
    id: str
    user_id: str
    file_name: str
    file_url: str
    parsed_json: Dict[str, Any]
    ats_score: int
    ats_feedback: Dict[str, Any]
    sde_readiness_score: int
    google_readiness_score: int
    google_feedback: Dict[str, Any]
    project_score: int
    project_feedback: List[Dict[str, Any]]
    skills_assessment: Dict[str, Any]
    achievements_feedback: List[Dict[str, Any]]
    interview_readiness: Dict[str, Any]
    roadmap: Dict[str, Any]
    rewritten_resume: Optional[Dict[str, Any]] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class ResumeListResponse(BaseModel):
    id: str
    file_name: str
    ats_score: int
    google_readiness_score: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- Profile Analysis Schemas ---
class ProfileAnalysisCreate(BaseModel):
    platform: str  # "github" or "leetcode"
    username: str

class ProfileAnalysisResponse(BaseModel):
    id: str
    user_id: str
    platform: str
    username: str
    analysis_data: Dict[str, Any]
    created_at: datetime

    class Config:
        from_attributes = True

# --- Chat Schemas ---
class ChatMessageCreate(BaseModel):
    resume_id: str
    content: str

class ChatMessageResponse(BaseModel):
    id: str
    user_id: str
    resume_id: str
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Admin Schemas ---
class AdminDashboardStats(BaseModel):
    total_users: int
    total_resumes: int
    average_ats_score: float
    average_google_score: float
    most_missing_skills: List[str]
    common_weaknesses: List[str]
    score_distribution: Dict[str, int]
