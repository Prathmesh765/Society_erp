"""
Run once to set up demo data:

    cd backend
    python -m app.seed
"""
from datetime import datetime, timedelta

from app.database import Base, engine, SessionLocal
from app import models
from app.security import hash_password

Base.metadata.create_all(bind=engine)
db = SessionLocal()

if not db.query(models.User).filter(models.User.email == "admin@society.com").first():
    bungalow_a = models.Bungalow(number="A-101", block="A", area_sqft=1800)
    bungalow_b = models.Bungalow(number="B-204", block="B", area_sqft=2200)
    db.add_all([bungalow_a, bungalow_b])
    db.commit()
    db.refresh(bungalow_a)
    db.refresh(bungalow_b)

    admin = models.User(
        full_name="Admin (Facility Manager)",
        email="admin@society.com",
        hashed_password=hash_password("admin123"),
        role=models.RoleEnum.admin,
    )
    head = models.User(
        full_name="Priya Sharma",
        email="head@society.com",
        hashed_password=hash_password("head123"),
        role=models.RoleEnum.society_head,
        bungalow_id=bungalow_a.id,
    )
    resident = models.User(
        full_name="Rahul Verma",
        email="resident@society.com",
        hashed_password=hash_password("resident123"),
        role=models.RoleEnum.resident,
        bungalow_id=bungalow_b.id,
    )
    db.add_all([admin, head, resident])
    db.commit()

    db.add_all([
        models.FamilyMember(bungalow_id=bungalow_b.id, name="Anita Verma", relation="Spouse", age=34, gender="Female"),
        models.FamilyMember(bungalow_id=bungalow_b.id, name="Aarav Verma", relation="Son", age=8, gender="Male"),
        models.HouseHelp(bungalow_id=bungalow_b.id, name="Sunita Devi", role="maid", entry_time="08:00", exit_time="11:00"),
    ])

    db.add(models.MaintenanceInvoice(
        bungalow_id=bungalow_b.id, period="2026-07", amount=3500,
        due_date=datetime.utcnow() + timedelta(days=10),
    ))

    db.add(models.Notification(
        title="Water tank cleaning on Sunday",
        message="Water supply will be interrupted from 9 AM to 1 PM this Sunday for annual tank cleaning.",
        audience=models.NotificationAudience.all,
        is_pinned=True,
        created_by_id=admin.id,
    ))

    db.add(models.ServiceRequest(
        raised_by_id=resident.id,
        bungalow_id=bungalow_b.id,
        title="Build a tennis court",
        description="Requesting the society to convert the unused plot near Gate 2 into a tennis court.",
        category=models.RequestCategory.amenity,
        estimated_cost=450000,
        priority="normal",
    ))

    db.commit()
    print("Seed data created.")
    print("Login with: admin@society.com / admin123")
    print("           head@society.com / head123")
    print("           resident@society.com / resident123")
else:
    print("Seed data already exists — skipping.")

db.close()
