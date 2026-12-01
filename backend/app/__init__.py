
from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from flask_jwt_extended import JWTManager
import os

from dotenv import load_dotenv

load_dotenv()

db = SQLAlchemy()
jwt = JWTManager()


def create_app():
    app = Flask(__name__)

    # Application configuration
    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY")
    app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY")

    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///campusfind.db"
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    app.config["UPLOAD_FOLDER"] = os.path.join(
        app.root_path, "..", "uploads"
    )

    # Initialize extensions
    db.init_app(app)
    jwt.init_app(app)
    CORS(app)
    
    
    app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024
    
    
    # for authentication ye maine likha hai
    from app.routes.auth import auth_bp
    app.register_blueprint(auth_bp)
    
    from app.routes.reports import reports_bp
    app.register_blueprint(reports_bp)
    
    from app.routes.claims import claims_bp
    app.register_blueprint(claims_bp)
    
    from app.routes.admin import admin_bp
    app.register_blueprint(admin_bp)
    
    
    
    
    
    # Import models and create database tables
    from app.models import User, Report, Claim, Notification

    with app.app_context():
        db.create_all()
        
        
        


    # Health check API
    @app.route("/api/health", methods=["GET"])
    def health_check():
        return jsonify({
            "success": True,
            "message": "CampusFind AI backend is running!",
            "status": "healthy"
        }), 200

    return app
