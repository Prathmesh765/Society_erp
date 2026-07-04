from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.deps import get_current_user, require_roles

router = APIRouter(prefix="/api/requests", tags=["requests"])


@router.get("", response_model=List[schemas.RequestOut])
def list_requests(
    status_filter: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    q = db.query(models.ServiceRequest)
    if current_user.role.value == "resident":
        q = q.filter(models.ServiceRequest.raised_by_id == current_user.id)
    if status_filter:
        q = q.filter(models.ServiceRequest.status == status_filter)
    return q.order_by(models.ServiceRequest.created_at.desc()).all()


@router.post("", response_model=schemas.RequestOut)
def create_request(
    payload: schemas.RequestCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = models.ServiceRequest(
        raised_by_id=current_user.id,
        bungalow_id=current_user.bungalow_id,
        **payload.model_dump(),
    )
    db.add(req)
    db.commit()
    db.refresh(req)
    return req


@router.get("/{request_id}", response_model=schemas.RequestOut)
def get_request(
    request_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    req = db.query(models.ServiceRequest).filter(models.ServiceRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    if current_user.role.value == "resident" and req.raised_by_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")
    return req


@router.patch("/{request_id}/review", response_model=schemas.RequestOut)
def review_request(
    request_id: int,
    payload: schemas.RequestReview,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("admin", "society_head")),
):
    """Admin/society head approves, rejects, or marks progress on a request
    (e.g. a resident's proposal to build a tennis court)."""
    req = db.query(models.ServiceRequest).filter(models.ServiceRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    req.status = payload.status
    req.review_comment = payload.review_comment
    req.reviewed_by_id = current_user.id
    db.commit()
    db.refresh(req)
    return req
