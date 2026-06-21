from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.app.api.deps import get_current_user, get_db
from backend.app.models.models import User, Resume, ChatMessage
from backend.app.schemas.schemas import ChatMessageCreate, ChatMessageResponse
from backend.app.services.ai_service import AIService

router = APIRouter()

@router.post("", response_model=ChatMessageResponse, status_code=status.HTTP_201_CREATED)
def send_mentor_message(
    payload: ChatMessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submits user query, invokes the AI Mentor responder inside the resume's evaluation context,
    and logs logs to database.
    """
    # Verify resume matches current user
    resume = db.query(Resume).filter(Resume.id == payload.resume_id, Resume.user_id == current_user.id).first()
    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume context not found."
        )

    # 1. Fetch previous dialogue steps for context
    history_records = db.query(ChatMessage).filter(
        ChatMessage.resume_id == payload.resume_id,
        ChatMessage.user_id == current_user.id
    ).order_by(ChatMessage.created_at.asc()).all()
    
    chat_history = [{"role": msg.role, "content": msg.content} for msg in history_records]

    # Save user query
    user_msg = ChatMessage(
        user_id=current_user.id,
        resume_id=payload.resume_id,
        role="user",
        content=payload.content
    )
    db.add(user_msg)
    db.commit()

    try:
        # 2. Query AI Mentor engine
        # We pass a combined model dict representation of the resume to customize the response
        resume_data = {
            "name": resume.parsed_json.get("name"),
            "ats_score": resume.ats_score,
            "google_readiness_score": resume.google_readiness_score,
            "ats_feedback": resume.ats_feedback,
            "skills_assessment": resume.skills_assessment
        }
        
        mentor_text = AIService.get_mentor_response(
            resume_data=resume_data,
            chat_history=chat_history,
            message=payload.content
        )
        
        # Save AI reply
        ai_msg = ChatMessage(
            user_id=current_user.id,
            resume_id=payload.resume_id,
            role="assistant",
            content=mentor_text
        )
        db.add(ai_msg)
        db.commit()
        db.refresh(ai_msg)
        
        return ai_msg
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Mentor dialogue generation failed: {str(e)}"
        )

@router.get("/history/{resume_id}", response_model=List[ChatMessageResponse])
def get_chat_history(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns dialogue history for an evaluated resume context.
    """
    history = db.query(ChatMessage).filter(
        ChatMessage.resume_id == resume_id,
        ChatMessage.user_id == current_user.id
    ).order_by(ChatMessage.created_at.asc()).all()
    return history
