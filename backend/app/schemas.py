from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional

# Message Schemas
class MessageBase(BaseModel):
    role: str = Field(..., description="Role of the sender: 'user' or 'assistant'")
    content: str = Field(..., description="Content of the message")

class MessageCreate(MessageBase):
    pass

class MessageResponse(MessageBase):
    id: str
    conversation_id: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Conversation Schemas
class ConversationBase(BaseModel):
    title: str = Field(default="New Conversation")

class ConversationCreate(ConversationBase):
    pass

class ConversationResponse(ConversationBase):
    id: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# Specific Chat Request & Response Schemas
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000, description="User message to the AI")
    conversation_id: Optional[str] = Field(None, description="Optional ID of the active conversation")

class ChatResponse(BaseModel):
    response: str = Field(..., description="AI response content")
    conversation_id: str = Field(..., description="ID of the conversation this message belongs to")
