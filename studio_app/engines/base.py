from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Literal, Protocol, get_args

from ..events import Event
from ..policy import Action, Verdict

Effort = Literal["low", "medium", "high", "xhigh", "max"]
EFFORTS = get_args(Effort)


@dataclass(frozen=True)
class SessionSpec:
    conv_id: str
    cwd: Path
    model: str | None
    effort: Effort | None
    mode: Literal["auto", "ask", "plan"]
    native_id: str | None
    system_append: str
    mcp_url: str | None
    mcp_token: str | None


@dataclass(frozen=True)
class UserTurn:
    text: str
    images: tuple[Path, ...] = ()
    files: tuple[Path, ...] = ()


Decide = Callable[[Action], Verdict]


class EngineSession(Protocol):
    native_id: str | None

    def send(self, turn: UserTurn) -> None: ...
    def interrupt(self) -> None: ...
    def answer(self, request_id: str, answer: dict) -> None: ...
    def close(self) -> None: ...


class Engine(Protocol):
    id: str
    label: str
    files: str
    question: str
    asks_permission: bool

    def probe(self) -> dict: ...
    def open(self, spec: SessionSpec, emit: Callable[[Event], None], decide: Decide) -> EngineSession: ...
