import asyncio
from contextlib import asynccontextmanager

from voice_studio.runtime import state_dir
from voice_studio.server import app

from .engines.claude import ClaudeEngine
from .engines.codex import CodexEngine
from .engines.antigravity import AntigravityEngine
from .guard import ChatGuard
from . import mcp
from .routers import chat, library, video
from .runner import Runner
from .store import Store


@asynccontextmanager
async def lifespan(application):
    store = Store(state_dir() / "studio/chat.sqlite3")
    application.state.chat_store = store
    application.state.mcp_token = mcp.external_token(store.root)
    runner = Runner(store, chat.REPO, ClaudeEngine(), CodexEngine(), AntigravityEngine())
    application.state.chat_runner = runner
    try:
        yield
    finally:
        await asyncio.to_thread(runner.close)
        del application.state.chat_runner
        del application.state.mcp_token
        store.close()
        del application.state.chat_store


chat.router.lifespan_context = lifespan
app.include_router(chat.router)
app.include_router(video.router)
app.include_router(library.router)
app.include_router(mcp.router)
app.add_middleware(ChatGuard)
