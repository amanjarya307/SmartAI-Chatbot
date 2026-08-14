import os
import google.generativeai as genai
from app.config import settings

class ChatbotService:
    def __init__(self):
        self.api_key = None
        self.configured = False
        self.model = None
        self._setup()

    def _setup(self):
        api_key = settings.GEMINI_API_KEY or os.environ.get("GEMINI_API_KEY")
        if api_key and api_key.strip() and api_key != "your_gemini_api_key_here":
            try:
                genai.configure(api_key=api_key)
                self.model = genai.GenerativeModel(
                    model_name="gemini-flash-latest",
                    system_instruction=(
                        "You are SmartAI, a helpful, polite, and advanced AI assistant. "
                        "Respond using clear and structured Markdown. For code, specify the programming language "
                        "at the start of the code block. Keep explanations readable and clean."
                    )
                )
                self.configured = True
                self.api_key = api_key
            except Exception:
                self.configured = False
        else:
            self.configured = False

    def generate_response(self, prompt: str, history: list) -> str:
        if not self.configured:
            self._setup()

        if not self.configured or not self.api_key or self.api_key == "your_gemini_api_key_here":
            raise ValueError(
                "Gemini API Key is not configured. Please add your GEMINI_API_KEY to the "
                "backend/.env file and restart the server."
            )

        # Window history to the latest 20 messages for prompt efficiency and rate-limit safeguards
        recent_history = history[-20:] if len(history) > 20 else history

        # Convert database history into valid alternating Gemini API format
        formatted_contents = []
        last_role = None
        for msg in recent_history:
            role = "user" if msg.role == "user" else "model"
            content = str(msg.content).strip()
            if not content:
                continue
            # Avoid consecutive messages with the same role by merging or taking the latest
            if role == last_role and formatted_contents:
                formatted_contents[-1]["parts"].append(content)
            else:
                formatted_contents.append({
                    "role": role,
                    "parts": [content]
                })
                last_role = role

        # Append current user prompt
        if formatted_contents and formatted_contents[-1]["role"] == "user":
            formatted_contents[-1]["parts"].append(prompt)
        else:
            formatted_contents.append({
                "role": "user",
                "parts": [prompt]
            })

        try:
            response = self.model.generate_content(formatted_contents)
            
            # Check response safety or empty text
            if not response or not response.text:
                raise RuntimeError("No text content returned from the AI model.")
            return response.text
        except Exception as e:
            error_str = str(e)
            if "ResourceExhausted" in error_str or "429" in error_str:
                raise RuntimeError("AI service quota exceeded. Please try again in a moment.")
            elif "DeadlineExceeded" in error_str or "504" in error_str:
                raise RuntimeError("AI request timed out. Please try sending a shorter message.")
            else:
                raise RuntimeError(f"Gemini AI Error: {error_str}")
