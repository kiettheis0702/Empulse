from contextlib import asynccontextmanager

from voice_studio.runtime import state_dir
from voice_studio.server import app

from .guard import ChatGuard
from .routers.chat import router
from .store import Store


@asynccontextmanager
async def lifespan(application):
    store = Store(state_dir() / "studio/chat.sqlite3")
    application.state.chat_store = store
    try:
        yield
    finally:
        store.close()
        del application.state.chat_store


router.lifespan_context = lifespan
app.include_router(router)
app.add_middleware(ChatGuard)
