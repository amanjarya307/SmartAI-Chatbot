# SmartAI Chatbot 🤖

An advanced, full-stack AI Conversational Platform built with **FastAPI**, **SQLite**, **SQLAlchemy**, **Google Gemini**, **React 18**, **TypeScript**, and **Tailwind CSS**.

---

## Project Overview

SmartAI Chatbot delivers a seamless, responsive, and intelligent chatbot experience. Designed with modern web standards, it offers clean conversation management, persistent storage, real-time message streaming feedback, multi-turn AI context awareness, and a dark-mode glassmorphic user interface.

---

## Features

- 💬 **Multi-turn AI Conversations**: Context-aware dialogue with intelligent conversational windowing.
- 🗂️ **Session & History Management**: Create, switch, clear, and delete conversations with cascading SQLite relationships.
- ⚡ **Optimistic UI Updates**: Immediate message rendering with rollback protection on network errors.
- 🛡️ **Robust Security Architecture**: Gemini API key remains strictly isolated on the backend server.
- 🎨 **Modern Glassmorphic UI**: Tailored color palette, dark mode aesthetics, syntax-highlighted code blocks with one-click copy, and responsive slide-out navigation.
- 📱 **100% Mobile & Tablet Responsive**: Optimized viewports across mobile (375px+), tablet (768px+), and desktop (1440px+).
- 🧪 **Comprehensive Test Coverage**: Pytest test suite covering endpoints, schema validation, and database operations.

---

## Technology Stack

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **ORM & Database**: SQLAlchemy 2.0+ with SQLite (`chatbot.db`)
- **Validation**: Pydantic V2 & Pydantic-Settings
- **AI Engine**: Google Generative AI (Gemini Flash Model)
- **Testing**: Pytest & HTTPX TestClient
- **Server**: Uvicorn ASGI

### Frontend
- **Framework**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + Custom CSS Utilities
- **Icons**: Lucide React
- **Typography**: Inter & JetBrains Mono Google Fonts

---

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   React 18 Frontend                     │
│  (Sidebar, ChatArea, MarkdownRenderer, WelcomeScreen)   │
└────────────────────────────┬────────────────────────────┘
                             │  HTTP / REST (/api)
┌────────────────────────────▼────────────────────────────┐
│                    FastAPI Backend                      │
│       (CORS, Validation, Pydantic V2 Schemas)           │
└──────────────┬───────────────────────────┬──────────────┘
               │                           │
┌──────────────▼─────────────┐ ┌───────────▼──────────────┐
│       SQLite Database      │ │      Google Gemini AI    │
│  (Conversations, Messages) │ │  (Gemini Flash Endpoint) │
└────────────────────────────┘ └──────────────────────────┘
```

---

## AI Integration

- The AI service utilizes **Google Gemini** with structured system prompts for markdown output and code blocks.
- **Context Windowing**: Chat history is automatically normalized into alternating `user` and `model` turns, limiting to the latest 20 messages to ensure low latency and cost efficiency.
- **Error Shielding**: Raw Gemini exceptions, timeouts, and rate limits are caught and transformed into user-friendly notifications without leaking API internals.

---

## Database Schema

- **`conversations`**:
  - `id` (VARCHAR UUID, Primary Key)
  - `title` (VARCHAR)
  - `created_at` (DATETIME)
  - `updated_at` (DATETIME, Indexed)
  - *Relationship*: `messages` (Cascade delete orphan)

- **`messages`**:
  - `id` (VARCHAR UUID, Primary Key)
  - `conversation_id` (VARCHAR UUID, Foreign Key -> `conversations.id`, Indexed)
  - `role` (VARCHAR: `user` | `assistant`)
  - `content` (TEXT)
  - `created_at` (DATETIME, Indexed)

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Service health status & timestamp |
| `POST` | `/api/chat` | Send message & generate AI response |
| `GET` | `/api/conversations` | List all saved conversations (sorted by recent) |
| `GET` | `/api/conversations/{id}` | Get complete message history for conversation |
| `DELETE` | `/api/conversations/{id}` | Delete conversation & cascade remove messages |
| `GET` | `/docs` | Interactive Swagger OpenAPI documentation |

---

## Installation & Setup

### 1. Prerequisites
- Python 3.11+
- Node.js 18+ and npm

### 2. Backend Setup
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate      # Windows
# or: source venv/bin/activate  # macOS/Linux

pip install -r requirements.txt
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

---

## Environment Variables

Create a `.env` file in the `backend/` directory:

```ini
# backend/.env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
```

> **Note**: Get your API key from [Google AI Studio](https://aistudio.google.com/). `.env` is ignored in git by default.

---

## Running Locally

### Start Backend
```bash
cd backend
.\venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
- Backend runs at: `http://127.0.0.1:8000`
- Swagger Documentation: `http://127.0.0.1:8000/docs`

### Start Frontend
```bash
cd frontend
npm run dev
```
- Frontend runs at: `http://localhost:5173`

---

## Testing

### Run Backend Unit & Integration Tests
```bash
cd backend
.\venv\Scripts\pytest.exe tests -v
```

### Run Frontend Production Build
```bash
cd frontend
npm run build
```

---

## Security

- **Backend-Only Secrets**: `GEMINI_API_KEY` is loaded strictly on the server and is never passed to frontend bundles.
- **Git Security**: Comprehensive `.gitignore` ignores all `.env`, `.env.*`, and database files.
- **Input Sanitization**: Multi-layer input length bounds (max 4,000 chars) and whitespace trimming.
- **Foreign Key Enforcement**: Explicit SQLite PRAGMA configuration preventing orphaned records.

---

## Future Scope

- 🎙️ Voice input / Speech-to-text integration
- 📁 File & Document upload with multimodal Gemini analysis
- 🌓 Light / Dark theme switcher
- 🔄 Export conversations as Markdown or PDF
