import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from contextlib import asynccontextmanager
from database import engine, Base
from routers import projects, lessons, learning, chat

Base.metadata.create_all(bind=engine)

IS_PROD = getattr(sys, "frozen", False) or os.getenv("PROD", "") == "1"

if getattr(sys, "frozen", False):
    BASE_DIR = sys._MEIPASS
else:
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))


@asynccontextmanager
async def lifespan(app: FastAPI):
    if getattr(sys, "frozen", False):
        import webbrowser
        import random
        webbrowser.open_new(f"http://localhost:8000/?_={random.randint(10000, 99999)}")
    yield


app = FastAPI(title="Linux_in_HCI API", version="1.0.0", lifespan=lifespan)

# Routers first so they take precedence over SPA fallback
app.include_router(projects.router)
app.include_router(lessons.router)
app.include_router(chat.router)
app.include_router(learning.router)

if IS_PROD:
    frontend_dir = os.path.join(BASE_DIR, "frontend", "dist")

    if os.path.isdir(frontend_dir):
        app.mount("/assets", StaticFiles(directory=os.path.join(frontend_dir, "assets")), name="assets")

        _nocache = {"Cache-Control": "no-cache, no-store, must-revalidate"}

        @app.get("/")
        async def serve_index():
            return FileResponse(os.path.join(frontend_dir, "index.html"), headers=_nocache)

        @app.get("/{path:path}")
        async def spa_fallback(path: str):
            file_path = os.path.join(frontend_dir, path)
            if os.path.isfile(file_path):
                return FileResponse(file_path)
            return FileResponse(os.path.join(frontend_dir, "index.html"), headers=_nocache)
else:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:5173"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @app.get("/")
    def root():
        return {"status": "ok", "app": "Linux_in_HCI"}


# === Entry point for frozen exe ===
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
