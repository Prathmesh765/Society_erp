import os
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent


class Settings(BaseSettings):
    database_url: str = "sqlite:///./society_erp.db"
    secret_key: str = "dev-secret-change-me"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 480

    # Root folder for all files the ERP stores on disk.
    file_storage_root: str = "./storage"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()

# ---------------------------------------------------------------------------
# Efficient file system layout for uploads.
#
# storage/
#   avatars/<user_id>/<filename>              -> profile photos
#   bungalows/<bungalow_id>/id_proofs/<file>  -> house-help ID proofs
#   requests/<request_id>/attachments/<file>  -> photos/quotes attached to a request
#   invoices/<invoice_id>/receipts/<file>     -> payment receipts
#
# Files are namespaced by entity id so a folder never grows unbounded and
# permissions/cleanup can be scoped per-record (e.g. delete a bungalow's
# folder when the bungalow is removed).
# ---------------------------------------------------------------------------
STORAGE_ROOT = Path(settings.file_storage_root)


def storage_path(*parts: str) -> Path:
    """Build (and ensure) a path inside the storage root."""
    path = STORAGE_ROOT.joinpath(*parts)
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


def ensure_storage_dirs() -> None:
    for sub in ["avatars", "bungalows", "requests", "invoices"]:
        (STORAGE_ROOT / sub).mkdir(parents=True, exist_ok=True)
