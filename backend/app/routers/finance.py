from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.deps import get_current_user, require_roles

router = APIRouter(prefix="/api/finance", tags=["finance"])


def _visible_invoices_query(db: Session, user: models.User, bungalow_id: Optional[int]):
    q = db.query(models.MaintenanceInvoice)
    if user.role.value == "resident":
        q = q.filter(models.MaintenanceInvoice.bungalow_id == user.bungalow_id)
    elif bungalow_id:
        q = q.filter(models.MaintenanceInvoice.bungalow_id == bungalow_id)
    return q


@router.get("/invoices", response_model=List[schemas.InvoiceOut])
def list_invoices(
    bungalow_id: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # residents may only ever see their own bungalow's invoices
    return _visible_invoices_query(db, current_user, bungalow_id).order_by(
        models.MaintenanceInvoice.due_date.desc()
    ).all()


@router.post("/invoices", response_model=schemas.InvoiceOut)
def create_invoice(
    payload: schemas.InvoiceCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("admin", "society_head")),
):
    invoice = models.MaintenanceInvoice(**payload.model_dump())
    db.add(invoice)
    db.commit()
    db.refresh(invoice)
    return invoice


@router.post("/invoices/{invoice_id}/pay", response_model=schemas.PaymentOut)
def pay_invoice(
    invoice_id: int,
    payload: schemas.PaymentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    invoice = db.query(models.MaintenanceInvoice).filter(models.MaintenanceInvoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    if current_user.role.value == "resident" and invoice.bungalow_id != current_user.bungalow_id:
        raise HTTPException(status_code=403, detail="You can only pay invoices for your own home")

    payment = models.Payment(invoice_id=invoice_id, **payload.model_dump())
    db.add(payment)

    total_paid = sum(p.amount_paid for p in invoice.payments) + payload.amount_paid
    if total_paid >= invoice.amount:
        invoice.status = models.InvoiceStatus.paid
    db.commit()
    db.refresh(payment)
    return payment


@router.get("/invoices/{invoice_id}/payments", response_model=List[schemas.PaymentOut])
def invoice_payments(
    invoice_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    invoice = db.query(models.MaintenanceInvoice).filter(models.MaintenanceInvoice.id == invoice_id).first()
    if not invoice:
        raise HTTPException(status_code=404, detail="Invoice not found")
    if current_user.role.value == "resident" and invoice.bungalow_id != current_user.bungalow_id:
        raise HTTPException(status_code=403, detail="Not authorized")
    return invoice.payments


@router.get("/summary", response_model=schemas.FinanceSummary)
def finance_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(require_roles("admin", "society_head")),
):
    invoices = db.query(models.MaintenanceInvoice).all()
    now = datetime.utcnow()
    total_billed = sum(i.amount for i in invoices)
    total_collected = sum(p.amount_paid for i in invoices for p in i.payments)
    total_pending = sum(
        i.amount - sum(p.amount_paid for p in i.payments)
        for i in invoices if i.status != models.InvoiceStatus.paid
    )
    total_overdue = sum(
        i.amount - sum(p.amount_paid for p in i.payments)
        for i in invoices
        if i.status != models.InvoiceStatus.paid and i.due_date < now
    )
    return schemas.FinanceSummary(
        total_billed=total_billed,
        total_collected=total_collected,
        total_pending=total_pending,
        total_overdue=total_overdue,
    )
