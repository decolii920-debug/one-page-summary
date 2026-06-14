from __future__ import annotations

import json
import os
from collections.abc import AsyncIterator
from pathlib import Path
from typing import Any

import anthropic
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from study_09.search import format_results_for_prompt, web_search

MODEL = "claude-opus-4-7"
STATIC_DIR = Path(__file__).parent / "static"

SYSTEM_PROMPT_SEARCH = """You are an AI search engine like Perplexity.
You will be given a user query and a list of web search results.

Your job:
1. Synthesize an accurate, well-structured answer based on the search results.
2. Cite sources inline using bracket notation like [1], [2], matching the
   numbered results.
3. Be concise but thorough. Use Markdown formatting (headings, lists, bold)
   where it improves readability.
4. If the search results do not contain enough information, say so explicitly
   and answer with what you know, clearly marking that part as uncited.
5. Reply in the same language as the user's query."""

SYSTEM_PROMPT_CHAT = """You are a helpful AI assistant. Answer the user's
questions clearly and concisely using Markdown formatting where helpful.
Reply in the same language as the user's query."""


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    mode: str = Field(default="search", pattern="^(search|chat)$")


def create_app() -> FastAPI:
    app = FastAPI(title="Study-09 AI Search")

    if not STATIC_DIR.exists():
        raise RuntimeError(f"Static directory not found: {STATIC_DIR}")

    app.mount("/assets", StaticFiles(directory=STATIC_DIR), name="assets")

    @app.get("/")
    async def index() -> FileResponse:
        return FileResponse(STATIC_DIR / "index.html")

    @app.get("/healthz")
    async def healthz() -> dict[str, str]:
        return {"status": "ok"}

    @app.post("/api/chat")
    async def chat(request: ChatRequest) -> StreamingResponse:
        if not request.messages:
            raise HTTPException(status_code=400, detail="messages must not be empty")
        if request.messages[-1].role != "user":
            raise HTTPException(status_code=400, detail="last message must be from user")
        if not os.environ.get("ANTHROPIC_API_KEY"):
            raise HTTPException(
                status_code=500,
                detail="ANTHROPIC_API_KEY is not set. Set it in your environment.",
            )
        return StreamingResponse(
            _event_stream(request),
            media_type="text/event-stream",
            headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
        )

    return app


def _sse(event: str, data: Any) -> bytes:
    return f"event: {event}\ndata: {json.dumps(data, ensure_ascii=False)}\n\n".encode()


async def _event_stream(request: ChatRequest) -> AsyncIterator[bytes]:
    user_query = request.messages[-1].content
    citations: list[dict[str, str]] = []
    system_prompt = SYSTEM_PROMPT_CHAT
    messages_for_model: list[dict[str, str]] = [m.model_dump() for m in request.messages]

    if request.mode == "search":
        try:
            yield _sse("status", {"stage": "searching", "query": user_query})
            results = await web_search(user_query)
            citations = [r.to_dict() for r in results]
            yield _sse("sources", citations)
            system_prompt = SYSTEM_PROMPT_SEARCH
            search_context = format_results_for_prompt(user_query, results)
            messages_for_model = messages_for_model[:-1] + [
                {"role": "user", "content": search_context}
            ]
        except httpx_error_types() as exc:
            yield _sse("error", {"message": f"Web search failed: {exc}"})
            return

    yield _sse("status", {"stage": "generating"})

    client = anthropic.AsyncAnthropic()
    try:
        async with client.messages.stream(
            model=MODEL,
            max_tokens=8000,
            system=system_prompt,
            messages=messages_for_model,
            thinking={"type": "adaptive"},
            output_config={"effort": "medium"},
        ) as stream:
            async for text in stream.text_stream:
                yield _sse("token", {"text": text})
            final = await stream.get_final_message()
        yield _sse(
            "done",
            {
                "input_tokens": final.usage.input_tokens,
                "output_tokens": final.usage.output_tokens,
            },
        )
    except anthropic.APIStatusError as exc:
        yield _sse("error", {"message": f"Claude API error ({exc.status_code}): {exc.message}"})
    except anthropic.APIConnectionError as exc:
        yield _sse("error", {"message": f"Connection to Claude API failed: {exc}"})


def httpx_error_types() -> tuple[type[BaseException], ...]:
    import httpx

    return (httpx.HTTPError,)


app = None


def get_app() -> FastAPI:
    global app
    if app is None:
        app = create_app()
    return app
