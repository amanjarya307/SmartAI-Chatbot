from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.database import get_db
from app import models, schemas
from app.services.chatbot import ChatbotService
from app.config import settings

router = APIRouter()
chatbot_service = ChatbotService()

@router.post("/chat", response_model=schemas.ChatResponse)
def chat(request: schemas.ChatRequest, db: Session = Depends(get_db)):
    message_content = request.message.strip()
    
    # 1. Validation
    if not message_content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Message cannot be empty"
        )
        
    if len(message_content) > settings.MAX_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Message exceeds maximum allowed length of {settings.MAX_MESSAGE_LENGTH} characters."
        )

    # 2. Retrieve or create conversation
    conversation_id = request.conversation_id
    if conversation_id:
        conversation = db.query(models.Conversation).filter(models.Conversation.id == conversation_id).first()
        if not conversation:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Conversation not found"
            )
    else:
        # Create a new conversation with a default title from user message
        title_limit = 40
        title = message_content[:title_limit] + ("..." if len(message_content) > title_limit else "")
        conversation = models.Conversation(title=title)
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        conversation_id = conversation.id

    # 3. Retrieve history (excluding current message)
    history = db.query(models.Message).filter(
        models.Message.conversation_id == conversation_id
    ).order_by(models.Message.created_at.asc()).all()

    # 4. Generate AI response
    try:
        ai_response = chatbot_service.generate_response(message_content, history)
    except ValueError as ve:
        # Configuration error (missing API key)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(ve)
        )
    except RuntimeError as re:
        # Runtime Gemini API error
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(re)
        )
    except Exception as e:
        # Fallback for unexpected exceptions
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred during message generation: {str(e)}"
        )

    # 5. Save user & assistant messages to the DB
    try:
        user_msg = models.Message(
            conversation_id=conversation_id,
            role="user",
            content=message_content
        )
        assistant_msg = models.Message(
            conversation_id=conversation_id,
            role="assistant",
            content=ai_response
        )
        
        # Update conversation updated_at time
        conversation.updated_at = datetime.utcnow()
        
        db.add(user_msg)
        db.add(assistant_msg)
        db.commit()
    except Exception as dbe:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error while saving chat messages: {str(dbe)}"
        )

    return schemas.ChatResponse(
        response=ai_response,
        conversation_id=conversation_id
    )

@router.get("/conversations", response_model=List[schemas.ConversationResponse])
def get_conversations(db: Session = Depends(get_db)):
    conversations = db.query(models.Conversation).order_by(models.Conversation.updated_at.desc()).all()
    return conversations

@router.get("/conversations/{conversation_id}", response_model=List[schemas.MessageResponse])
def get_conversation_history(conversation_id: str, db: Session = Depends(get_db)):
    conversation = db.query(models.Conversation).filter(models.Conversation.id == conversation_id).first()
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    messages = db.query(models.Message).filter(
        models.Message.conversation_id == conversation_id
    ).order_by(models.Message.created_at.asc()).all()
    return messages

@router.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: str, db: Session = Depends(get_db)):
    conversation = db.query(models.Conversation).filter(models.Conversation.id == conversation_id).first()
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    try:
        db.delete(conversation)
        db.commit()
    except Exception as dbe:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database error while deleting conversation: {str(dbe)}"
        )
    return {"status": "success", "message": "Conversation deleted successfully."}
