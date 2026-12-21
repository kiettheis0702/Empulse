"""Names shared by project plans and pinnable take scopes."""
from typing import Annotated

from pydantic import Field

SLUG = r"^[\w][\w.-]*$"
Identifier = Annotated[str, Field(pattern=SLUG, max_length=256)]
