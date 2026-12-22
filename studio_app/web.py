import re
from pathlib import Path

from fastapi.responses import HTMLResponse
from starlette.exceptions import HTTPException as StarletteError
from starlette.staticfiles import StaticFiles


class StudioFiles(StaticFiles):
    def __init__(self, directory: Path):
        super().__init__(directory=directory, check_dir=False)

    async def check_config(self):
        # A separate frontend build is optional on API-only checkouts.
        pass

    async def get_response(self, path, scope):
        if not (Path(self.directory) / "index.html").is_file():
            return HTMLResponse('<html lang="vi"><meta charset="utf-8"><p>Giao diện mới chưa được build</p></html>',
                                headers={"Cache-Control": "no-store"})
        try:
            response = await super().get_response(path, scope)
        except StarletteError as exc:
            if exc.status_code != 404 or Path(path).suffix or "assets" in Path(path).parts:
                raise
            response = await super().get_response("index.html", scope)
        response.headers["Cache-Control"] = (
            "public, max-age=31536000, immutable" if re.search(r"-[\w-]{8,}\.\w+$", path)
            else "no-cache"
        )
        return response
