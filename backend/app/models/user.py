
from app import db
from werkzeug.security import generate_password_hash, check_password_hash


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)

    full_name = db.Column(db.String(100), nullable=False)

    email = db.Column(
        db.String(150),
        unique=True,
        nullable=False,
        index=True
    )

    password_hash = db.Column(db.String(255), nullable=False)

    email_type = db.Column(
        db.String(20),
        nullable=False,
        default="regular"
    )

    role = db.Column(
        db.String(20),
        nullable=False,
        default="student"
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )

    # Securely hash the user's password
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    # Verify the entered password
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "email_type": self.email_type,
            "role": self.role,
            "created_at": (
                self.created_at.isoformat()
                if self.created_at else None
            )
        }
