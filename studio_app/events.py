from dataclasses import dataclass
from typing import Literal

EventType = Literal["turn_start", "text", "tool_start", "tool_end", "approval", "question",
                    "answered", "artifact", "job", "notice", "turn_end"]


@dataclass(frozen=True)
class Event:
    type: EventType
    data: dict
