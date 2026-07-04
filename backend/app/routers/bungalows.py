import os
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.deps import get_current_user, require_roles
from app.config import storage_path

router = APIRouter(prefix="/api/bungalows", tags=["bungalows"])


def _assert_can_touch_bungalow(user: models.User, bungalow_id: int):
    """Admin/society_head can touch any bungalow; residents only their own."""
    if user.role.value in ("admin", "society_head"):
        return
    if user.bungalow_id != bungalow_id:
        raise HTTPException(status_code=403, detail="You can only manage your own home information")


@router.get("", response_model=List[schemas.BungalowSummary])
def list_bungalows(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("admin", "society_head")),
):
    bungalows = db.query(models.Bungalow).all()
    return [
        schemas.BungalowSummary(
            id=b.id, number=b.number, block=b.block, is_occupied=b.is_occupied,
            family_member_count=len(b.family_members),
        )
        for b in bungalows
    ]


@router.post("", response_model=schemas.BungalowOut)
def create_bungalow(
    payload: schemas.BungalowCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("admin")),
):
    if db.query(models.Bungalow).filter(models.Bungalow.number == payload.number).first():
        raise HTTPException(status_code=400, detail="Bungalow number already exists")
    bungalow = models.Bungalow(**payload.model_dump())
    db.add(bungalow)
    db.commit()
    db.refresh(bungalow)
    return bungalow


@router.get("/{bungalow_id}", response_model=schemas.BungalowOut)
def get_bungalow(
    bungalow_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _assert_can_touch_bungalow(current_user, bungalow_id)
    bungalow = db.query(models.Bungalow).filter(models.Bungalow.id == bungalow_id).first()
    if not bungalow:
        raise HTTPException(status_code=404, detail="Bungalow not found")
    return bungalow


# ---------- Family members ----------
@router.post("/{bungalow_id}/family-members", response_model=schemas.FamilyMemberOut)
def add_family_member(
    bungalow_id: int,
    payload: schemas.FamilyMemberCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _assert_can_touch_bungalow(current_user, bungalow_id)
    member = models.FamilyMember(bungalow_id=bungalow_id, **payload.model_dump())
    db.add(member)
    db.commit()
    db.refresh(member)
    return member


@router.delete("/{bungalow_id}/family-members/{member_id}")
def delete_family_member(
    bungalow_id: int,
    member_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _assert_can_touch_bungalow(current_user, bungalow_id)
    member = db.query(models.FamilyMember).filter(
        models.FamilyMember.id == member_id, models.FamilyMember.bungalow_id == bungalow_id
    ).first()
    if not member:
        raise HTTPException(status_code=404, detail="Family member not found")
    db.delete(member)
    db.commit()
    return {"deleted": True}


# ---------- House helps (maids, cooks, drivers, etc.) ----------
@router.post("/{bungalow_id}/house-helps", response_model=schemas.HouseHelpOut)
def add_house_help(
    bungalow_id: int,
    payload: schemas.HouseHelpCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _assert_can_touch_bungalow(current_user, bungalow_id)
    help_ = models.HouseHelp(bungalow_id=bungalow_id, **payload.model_dump())
    db.add(help_)
    db.commit()
    db.refresh(help_)
    return help_


@router.post("/{bungalow_id}/house-helps/{help_id}/id-proof", response_model=schemas.HouseHelpOut)
def upload_id_proof(
    bungalow_id: int,
    help_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _assert_can_touch_bungalow(current_user, bungalow_id)
    help_ = db.query(models.HouseHelp).filter(
        models.HouseHelp.id == help_id, models.HouseHelp.bungalow_id == bungalow_id
    ).first()
    if not help_:
        raise HTTPException(status_code=404, detail="House help not found")

    ext = os.path.splitext(file.filename)[1] or ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    dest = storage_path("bungalows", str(bungalow_id), "id_proofs", filename)
    with open(dest, "wb") as f:
        f.write(file.file.read())
    help_.id_proof_path = str(dest)
    db.commit()
    db.refresh(help_)
    return help_


@router.patch("/{bungalow_id}/house-helps/{help_id}/verify", response_model=schemas.HouseHelpOut)
def verify_house_help(
    bungalow_id: int,
    help_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("admin", "society_head")),
):
    help_ = db.query(models.HouseHelp).filter(
        models.HouseHelp.id == help_id, models.HouseHelp.bungalow_id == bungalow_id
    ).first()
    if not help_:
        raise HTTPException(status_code=404, detail="House help not found")
    help_.is_verified = True
    db.commit()
    db.refresh(help_)
    return help_


@router.delete("/{bungalow_id}/house-helps/{help_id}")
def delete_house_help(
    bungalow_id: int,
    help_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    _assert_can_touch_bungalow(current_user, bungalow_id)
    help_ = db.query(models.HouseHelp).filter(
        models.HouseHelp.id == help_id, models.HouseHelp.bungalow_id == bungalow_id
    ).first()
    if not help_:
        raise HTTPException(status_code=404, detail="House help not found")
    db.delete(help_)
    db.commit()
    return {"deleted": True}
