from app import create_app, db
from app.models import User

app = create_app()

with app.app_context():
    email = input("Enter the admin account email: ").strip().lower()

    user = User.query.filter_by(email=email).first()

    if not user:
        print("User not found. Check the email.")
    else:
        user.role = "admin"
        db.session.commit()
        print(f"{user.email} is now an admin!")