from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.config import ensure_storage_dirs
from app.routers import auth, users, bungalows, finance, requests, notifications

Base.metadata.create_all(bind=engine)
ensure_storage_dirs()

app = FastAPI(
    title="Society ERP API",
    description="ERP backend for managing bungalows, residents, finances, and requests in a housing society.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(bungalows.router)
app.include_router(finance.router)
app.include_router(requests.router)
app.include_router(notifications.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
