
from app import db


class Claim(db.Model):
    __tablename__ = "claims"

    id = db.Column(db.Integer, primary_key=True)

    message = db.Column(db.Text, nullable=False)

    status = db.Column(
        db.String(20),
        default="pending",
        nullable=False
    )
    
    recovery_confirmed = db.Column(
    db.Boolean,
    default=False,
    nullable=False
    )
    # pending, approved, rejected

    report_id = db.Column(
        db.Integer,
        db.ForeignKey("reports.id"),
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

    report = db.relationship(
        "Report",
        backref=db.backref("claims", lazy=True)
    )

    user = db.relationship(
        "User",
        backref=db.backref("claims", lazy=True)
    )

    def to_dict(self):
        return {
            "id": self.id,
            "message": self.message,
            "status": self.status,
            "recovery_confirmed": self.recovery_confirmed,
            "report_id": self.report_id,
            "user_id": self.user_id,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            )
        }
