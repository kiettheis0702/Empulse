import asyncio
from contextlib import asynccontextmanager

from voice_studio.runtime import state_dir
from voice_studio.server import app

from .engines.claude import ClaudeEngine
from .guard import ChatGuard
from .routers import chat
from .runner import Runner
from .store import Store


@asynccontextmanager
async def lifespan(application):
    store = Store(state_dir() / "studio/chat.sqlite3")
    application.state.chat_store = store
    runner = Runner(store, chat.REPO, ClaudeEngine())
    application.state.chat_runner = runner
    try:
        yield
    finally:
        await asyncio.to_thread(runner.close)
        del application.state.chat_runner
        store.close()
        del application.state.chat_store


chat.router.lifespan_context = lifespan
app.include_router(chat.router)
app.add_middleware(ChatGuard)
