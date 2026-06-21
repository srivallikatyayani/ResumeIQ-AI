import uuid
from sqlalchemy import Column, String, Integer, ForeignKey, DateTime, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from backend.app.core.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(String(255), primary_key=True)  # Clerk ID or mock user ID
    email = Column(String(255), unique=True, nullable=False, index=True)
    first_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    role = Column(String(50), default="candidate")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    resumes = relationship("Resume", back_populates="user", cascade="all, delete-orphan")
    profile_analyses = relationship("ProfileAnalysis", back_populates="user", cascade="all, delete-orphan")
    chat_messages = relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")


class Resume(Base):
    __tablename__ = "resumes"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(255), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_url = Column(String(512), nullable=False)
    
    # Store JSON data structures
    parsed_json = Column(JSON, nullable=False)           # {name, email, education, experience, projects, skills}
    
    ats_score = Column(Integer, default=0)
    ats_feedback = Column(JSON, nullable=False)          # {strengths: [], weaknesses: [], missing_keywords: []}
    
    sde_readiness_score = Column(Integer, default=0)
    google_readiness_score = Column(Integer, default=0)
    google_feedback = Column(JSON, nullable=False)       # {missing_areas: [], strengths: [], tips: []}
    
    project_score = Column(Integer, default=0)
    project_feedback = Column(JSON, nullable=False)      # List of evaluated projects: [{name, score, strengths, weaknesses}]
    
    skills_assessment = Column(JSON, nullable=False)     # {backend: 80, frontend: 60, ai_ml: 50, cloud: 70, database: 75, dsa: 90}
    achievements_feedback = Column(JSON, nullable=False) # [{before: "", after: "", reason: ""}]
    interview_readiness = Column(JSON, nullable=False)   # {resume_round: 85, online_assessment: 70, interview_round: 60}
    
    roadmap = Column(JSON, nullable=False)               # {day_30: [], day_60: [], day_90: []}
    rewritten_resume = Column(JSON, nullable=True)        # {summary, experience: [], projects: [], skills: []}
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    user = relationship("User", back_populates="resumes")
    chat_messages = relationship("ChatMessage", back_populates="resume", cascade="all, delete-orphan")


class ProfileAnalysis(Base):
    __tablename__ = "profile_analyses"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(255), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    platform = Column(String(50), nullable=False)        # "github" or "leetcode"
    username = Column(String(100), nullable=False)
    analysis_data = Column(JSON, nullable=False)         # Detailed stats and recommendations
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="profile_analyses")


class ChatMessage(Base):
    __tablename__ = "chat_messages"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(255), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    resume_id = Column(String(36), ForeignKey("resumes.id", ondelete="CASCADE"), nullable=False)
    role = Column(String(50), nullable=False)            # "user" or "assistant"
    content = Column(Text, nullable=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    user = relationship("User", back_populates="chat_messages")
    resume = relationship("Resume", back_populates="chat_messages")
