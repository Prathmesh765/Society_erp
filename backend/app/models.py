import enum
from datetime import datetime

from sqlalchemy import (
    Column, Integer, String, Float, Boolean, ForeignKey, DateTime, Text, Enum
)
from sqlalchemy.orm import relationship

from app.database import Base


class RoleEnum(str, enum.Enum):
    admin = "admin"
    society_head = "society_head"
    resident = "resident"


class RequestStatus(str, enum.Enum):
    pending = "pending"
    under_review = "under_review"
    approved = "approved"
    rejected = "rejected"
    completed = "completed"


class RequestCategory(str, enum.Enum):
    amenity = "amenity"          # e.g. build a tennis court
    maintenance = "maintenance"  # repairs
    complaint = "complaint"
    other = "other"


class InvoiceStatus(str, enum.Enum):
    pending = "pending"
    paid = "paid"
    overdue = "overdue"


class NotificationAudience(str, enum.Enum):
    all = "all"
    admin = "admin"
    society_head = "society_head"
    resident = "resident"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(Enum(RoleEnum), default=RoleEnum.resident, nullable=False)
    avatar_path = Column(String(255), nullable=True)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    bungalow_id = Column(Integer, ForeignKey("bungalows.id"), nullable=True)
    bungalow = relationship("Bungalow", back_populates="residents", foreign_keys=[bungalow_id])

    requests = relationship("ServiceRequest", back_populates="raised_by", foreign_keys="ServiceRequest.raised_by_id")
    notifications_posted = relationship("Notification", back_populates="created_by")


class Bungalow(Base):
    __tablename__ = "bungalows"

    id = Column(Integer, primary_key=True, index=True)
    number = Column(String(20), unique=True, nullable=False)   # e.g. "A-101"
    block = Column(String(20), nullable=True)
    area_sqft = Column(Float, nullable=True)
    is_occupied = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    residents = relationship("User", back_populates="bungalow", foreign_keys="User.bungalow_id")
    family_members = relationship("FamilyMember", back_populates="bungalow", cascade="all, delete-orphan")
    house_helps = relationship("HouseHelp", back_populates="bungalow", cascade="all, delete-orphan")
    invoices = relationship("MaintenanceInvoice", back_populates="bungalow", cascade="all, delete-orphan")
    requests = relationship("ServiceRequest", back_populates="bungalow")

    @property
    def family_member_count(self) -> int:
        return len(self.family_members)


class FamilyMember(Base):
    __tablename__ = "family_members"

    id = Column(Integer, primary_key=True, index=True)
    bungalow_id = Column(Integer, ForeignKey("bungalows.id"), nullable=False)
    name = Column(String(120), nullable=False)
    relation = Column(String(50), nullable=True)   # e.g. spouse, child, parent
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)
    contact = Column(String(20), nullable=True)

    bungalow = relationship("Bungalow", back_populates="family_members")


class HouseHelp(Base):
    __tablename__ = "house_helps"

    id = Column(Integer, primary_key=True, index=True)
    bungalow_id = Column(Integer, ForeignKey("bungalows.id"), nullable=False)
    name = Column(String(120), nullable=False)
    role = Column(String(50), default="maid")   # maid, cook, driver, gardener, etc.
    contact = Column(String(20), nullable=True)
    id_proof_number = Column(String(50), nullable=True)
    id_proof_path = Column(String(255), nullable=True)   # scanned copy on disk
    is_verified = Column(Boolean, default=False)
    entry_time = Column(String(10), nullable=True)   # "09:00"
    exit_time = Column(String(10), nullable=True)    # "13:00"
    created_at = Column(DateTime, default=datetime.utcnow)

    bungalow = relationship("Bungalow", back_populates="house_helps")


class MaintenanceInvoice(Base):
    __tablename__ = "maintenance_invoices"

    id = Column(Integer, primary_key=True, index=True)
    bungalow_id = Column(Integer, ForeignKey("bungalows.id"), nullable=False)
    period = Column(String(20), nullable=False)     # e.g. "2026-07"
    amount = Column(Float, nullable=False)
    due_date = Column(DateTime, nullable=False)
    status = Column(Enum(InvoiceStatus), default=InvoiceStatus.pending)
    notes = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    bungalow = relationship("Bungalow", back_populates="invoices")
    payments = relationship("Payment", back_populates="invoice", cascade="all, delete-orphan")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(Integer, primary_key=True, index=True)
    invoice_id = Column(Integer, ForeignKey("maintenance_invoices.id"), nullable=False)
    amount_paid = Column(Float, nullable=False)
    method = Column(String(30), default="upi")   # upi, cash, cheque, bank_transfer
    transaction_ref = Column(String(100), nullable=True)
    receipt_path = Column(String(255), nullable=True)
    paid_on = Column(DateTime, default=datetime.utcnow)

    invoice = relationship("MaintenanceInvoice", back_populates="payments")


class ServiceRequest(Base):
    """Covers both resident complaints/maintenance requests AND bigger society
    proposals such as 'build a tennis court', which admin/society_head review."""
    __tablename__ = "service_requests"

    id = Column(Integer, primary_key=True, index=True)
    raised_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    bungalow_id = Column(Integer, ForeignKey("bungalows.id"), nullable=True)

    title = Column(String(150), nullable=False)
    description = Column(Text, nullable=True)
    category = Column(Enum(RequestCategory), default=RequestCategory.other)
    estimated_cost = Column(Float, nullable=True)
    priority = Column(String(20), default="normal")   # low, normal, high, urgent
    status = Column(Enum(RequestStatus), default=RequestStatus.pending)

    reviewed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    review_comment = Column(String(255), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    raised_by = relationship("User", back_populates="requests", foreign_keys=[raised_by_id])
    reviewed_by = relationship("User", foreign_keys=[reviewed_by_id])
    bungalow = relationship("Bungalow", back_populates="requests")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    audience = Column(Enum(NotificationAudience), default=NotificationAudience.all)
    is_pinned = Column(Boolean, default=False)
    created_by_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    created_by = relationship("User", back_populates="notifications_posted")
