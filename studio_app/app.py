import asyncio
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi.responses import RedirectResponse

from voice_studio.runtime import state_dir
from voice_studio.server import create_app

from .engines.claude import ClaudeEngine
from .engines.codex import CodexEngine
from .engines.antigravity import AntigravityEngine
from .guard import ChatGuard
from . import mcp
from .routers import chat, create, edit, library, shelf, shorts, video, work
from .runner import Runner
from .store import Store
from .web import StudioFiles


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


app = create_app(api_only=False)
chat.router.lifespan_context = lifespan
app.include_router(chat.router)
app.include_router(video.router)
app.include_router(library.router)
app.include_router(work.router)
app.include_router(create.router)
app.include_router(edit.router)
app.include_router(shorts.router)
app.include_router(shelf.router)
app.include_router(mcp.router)
app.add_middleware(ChatGuard)
app.mount("/studio", StudioFiles(Path(__file__).resolve().parents[1] / "web/dist"), name="studio")


@app.get("/", include_in_schema=False)
def studio_home():
    return RedirectResponse("/studio/")
