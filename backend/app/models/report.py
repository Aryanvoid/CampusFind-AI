
from app import db


class Report(db.Model):
    __tablename__ = "reports"

    id = db.Column(db.Integer, primary_key=True)

    title = db.Column(db.String(150), nullable=False)

    description = db.Column(db.Text, nullable=False)

    category = db.Column(db.String(50), nullable=False)

    color = db.Column(db.String(50))

    brand = db.Column(db.String(100))

    location = db.Column(db.String(150), nullable=False)

    image = db.Column(db.String(255))

    report_type = db.Column(db.String(20), nullable=False)
    # lost or found

    status = db.Column(
        db.String(20),
        default="active",
        nullable=False
    )

    user_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )

    user = db.relationship(
        "User",
        backref=db.backref("reports", lazy=True)
    )

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "color": self.color,
            "brand": self.brand,
            "location": self.location,
            "image": self.image,
            "report_type": self.report_type,
            "status": self.status,
            "user_id": self.user_id,
            "reporter_name": self.user.full_name if self.user else "Unknown",
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            )
        }
