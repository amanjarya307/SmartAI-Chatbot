import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from unittest.mock import patch

from sqlalchemy.pool import StaticPool
from app.main import app
from app.database import Base, get_db
from app import models

# Set up database override using an in-memory SQLite DB with StaticPool
SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Dependency override
def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()

app.dependency_overrides[get_db] = override_get_db

client = TestClient(app)

@pytest.fixture(autouse=True)
def setup_db():
    # Create tables before each test, drop after
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data
    assert "project" in data

@patch("app.api.chat.chatbot_service.generate_response")
def test_chat_new_conversation(mock_generate):
    # Mock Gemini response
    mock_generate.return_value = "Mocked AI response content."

    # Test creating a new conversation
    payload = {
        "message": "Hello AI, this is a test message"
    }
    response = client.post("/api/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["response"] == "Mocked AI response content."
    assert "conversation_id" in data
    
    # Check that it stored the messages and conversation in database
    db = TestingSessionLocal()
    conv = db.query(models.Conversation).first()
    assert conv is not None
    assert "Hello AI, this is a test message" in conv.title
    
    msgs = db.query(models.Message).all()
    assert len(msgs) == 2
    assert msgs[0].role == "user"
    assert msgs[0].content == "Hello AI, this is a test message"
    assert msgs[1].role == "assistant"
    assert msgs[1].content == "Mocked AI response content."
    db.close()

@patch("app.api.chat.chatbot_service.generate_response")
def test_chat_existing_conversation(mock_generate):
    mock_generate.return_value = "Second response."

    # First message to create conversation
    response1 = client.post("/api/chat", json={"message": "First message"})
    conv_id = response1.json()["conversation_id"]

    # Second message to existing conversation
    response2 = client.post("/api/chat", json={"message": "Second message", "conversation_id": conv_id})
    assert response2.status_code == 200
    assert response2.json()["conversation_id"] == conv_id

    # Verify message count in database
    db = TestingSessionLocal()
    msgs = db.query(models.Message).filter(models.Message.conversation_id == conv_id).all()
    assert len(msgs) == 4  # (User1, Assist1, User2, Assist2)
    db.close()

def test_chat_invalid_conversation_id():
    response = client.post("/api/chat", json={"message": "Hello", "conversation_id": "nonexistent-uuid"})
    assert response.status_code == 404
    assert "Conversation not found" in response.json()["detail"]

def test_chat_validation_empty_message():
    response = client.post("/api/chat", json={"message": ""})
    assert response.status_code == 422  # Pydantic schema validation error (min_length=1)

    response2 = client.post("/api/chat", json={"message": "   "})
    assert response2.status_code == 400
    assert "cannot be empty" in response2.json()["detail"]

def test_chat_validation_too_long_message():
    long_msg = "a" * 4001
    response = client.post("/api/chat", json={"message": long_msg})
    # Since Pydantic schema specifies max_length=4000, it returns 422
    assert response.status_code == 422

def test_get_conversations_empty():
    response = client.get("/api/conversations")
    assert response.status_code == 200
    assert response.json() == []

@patch("app.api.chat.chatbot_service.generate_response")
def test_get_conversations_sorted(mock_generate):
    mock_generate.return_value = "Reply"
    
    # Create two conversations
    response1 = client.post("/api/chat", json={"message": "Chat One"})
    conv1_id = response1.json()["conversation_id"]
    
    response2 = client.post("/api/chat", json={"message": "Chat Two"})
    conv2_id = response2.json()["conversation_id"]
    
    # Get all conversations, recent first
    response = client.get("/api/conversations")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 2
    # Chat Two should be first since it was updated last
    assert data[0]["id"] == conv2_id
    assert data[1]["id"] == conv1_id

@patch("app.api.chat.chatbot_service.generate_response")
def test_delete_conversation(mock_generate):
    mock_generate.return_value = "Reply"
    response = client.post("/api/chat", json={"message": "To be deleted"})
    conv_id = response.json()["conversation_id"]

    # Verify conversation exists
    db = TestingSessionLocal()
    assert db.query(models.Conversation).filter(models.Conversation.id == conv_id).count() == 1
    assert db.query(models.Message).filter(models.Message.conversation_id == conv_id).count() == 2
    db.close()

    # Delete
    delete_response = client.delete(f"/api/conversations/{conv_id}")
    assert delete_response.status_code == 200
    assert "deleted successfully" in delete_response.json()["message"]

    # Verify database is cleaned up (cascade delete messages)
    db = TestingSessionLocal()
    assert db.query(models.Conversation).filter(models.Conversation.id == conv_id).count() == 0
    assert db.query(models.Message).filter(models.Message.conversation_id == conv_id).count() == 0
    db.close()

def test_delete_nonexistent_conversation():
    response = client.delete("/api/conversations/nonexistent-id")
    assert response.status_code == 404

@patch("app.api.chat.chatbot_service.generate_response")
def test_gemini_api_configuration_error(mock_generate):
    # Mock generation raising ValueError (simulating missing API Key)
    mock_generate.side_effect = ValueError("Gemini API key is not configured. Please set GEMINI_API_KEY...")
    
    response = client.post("/api/chat", json={"message": "Should raise config error"})
    assert response.status_code == 500
    assert "Gemini API key is not configured" in response.json()["detail"]

@patch("app.api.chat.chatbot_service.generate_response")
def test_gemini_api_runtime_error(mock_generate):
    # Mock generation raising RuntimeError (simulating network or api quota error)
    mock_generate.side_effect = RuntimeError("Gemini API Exception: Quota exceeded")
    
    response = client.post("/api/chat", json={"message": "Should raise runtime error"})
    assert response.status_code == 502
    assert "Gemini API Exception: Quota exceeded" in response.json()["detail"]
