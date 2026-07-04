from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, EmailStr, ConfigDict

from app.models import RoleEnum, RequestStatus, RequestCategory, InvoiceStatus, NotificationAudience


# ---------- Auth ----------
class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: RoleEnum
    user_id: int
    full_name: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# ---------- Users ----------
class UserBase(BaseModel):
    full_name: str
    email: EmailStr
    phone: Optional[str] = None


class UserCreate(UserBase):
    password: str
    role: RoleEnum = RoleEnum.resident
    bungalow_id: Optional[int] = None


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = None


class UserOut(UserBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    role: RoleEnum
    bungalow_id: Optional[int] = None
    avatar_path: Optional[str] = None
    is_active: bool
    created_at: datetime


# ---------- Family members ----------
class FamilyMemberBase(BaseModel):
    name: str
    relation: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    contact: Optional[str] = None


class FamilyMemberCreate(FamilyMemberBase):
    pass


class FamilyMemberOut(FamilyMemberBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    bungalow_id: int


# ---------- House helps ----------
class HouseHelpBase(BaseModel):
    name: str
    role: str = "maid"
    contact: Optional[str] = None
    id_proof_number: Optional[str] = None
    entry_time: Optional[str] = None
    exit_time: Optional[str] = None


class HouseHelpCreate(HouseHelpBase):
    pass


class HouseHelpOut(HouseHelpBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    bungalow_id: int
    is_verified: bool
    id_proof_path: Optional[str] = None


# ---------- Bungalows ----------
class BungalowBase(BaseModel):
    number: str
    block: Optional[str] = None
    area_sqft: Optional[float] = None
    is_occupied: bool = True


class BungalowCreate(BungalowBase):
    pass


class BungalowOut(BungalowBase):
    model_config = ConfigDict(from_attributes=True)
    id: int
    family_members: List[FamilyMemberOut] = []
    house_helps: List[HouseHelpOut] = []
    residents: List[UserOut] = []


class BungalowSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    number: str
    block: Optional[str] = None
    is_occupied: bool
    family_member_count: int = 0


# ---------- Finance ----------
class InvoiceCreate(BaseModel):
    bungalow_id: int
    period: str
    amount: float
    due_date: datetime
    notes: Optional[str] = None


class InvoiceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    bungalow_id: int
    period: str
    amount: float
    due_date: datetime
    status: InvoiceStatus
    notes: Optional[str] = None
    created_at: datetime


class PaymentCreate(BaseModel):
    amount_paid: float
    method: str = "upi"
    transaction_ref: Optional[str] = None


class PaymentOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    invoice_id: int
    amount_paid: float
    method: str
    transaction_ref: Optional[str] = None
    paid_on: datetime


class FinanceSummary(BaseModel):
    total_billed: float
    total_collected: float
    total_pending: float
    total_overdue: float


# ---------- Requests ----------
class RequestCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: RequestCategory = RequestCategory.other
    estimated_cost: Optional[float] = None
    priority: str = "normal"


class RequestReview(BaseModel):
    status: RequestStatus
    review_comment: Optional[str] = None


class RequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    raised_by_id: int
    bungalow_id: Optional[int] = None
    title: str
    description: Optional[str] = None
    category: RequestCategory
    estimated_cost: Optional[float] = None
    priority: str
    status: RequestStatus
    review_comment: Optional[str] = None
    created_at: datetime
    updated_at: datetime


# ---------- Notifications ----------
class NotificationCreate(BaseModel):
    title: str
    message: str
    audience: NotificationAudience = NotificationAudience.all
    is_pinned: bool = False


class NotificationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    message: str
    audience: NotificationAudience
    is_pinned: bool
    created_by_id: int
    created_at: datetime
