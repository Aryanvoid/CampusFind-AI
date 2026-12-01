
from flask import Blueprint, request, jsonify, current_app, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from PIL import Image, UnidentifiedImageError
from app import db
from app.models import User, Report
import os
import uuid
from io import BytesIO
from app.ai.matching import calculate_similarity

reports_bp = Blueprint(
    "reports",
    __name__,
    url_prefix="/api/reports"
)

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}
MAX_IMAGE_SIZE = 5 * 1024 * 1024


@reports_bp.route("/", methods=["POST"])
@jwt_required()
def create_report():

    data = request.form

    title = data.get("title", "").strip()
    description = data.get("description", "").strip()
    category = data.get("category", "").strip()
    color = data.get("color", "").strip()
    brand = data.get("brand", "").strip()
    location = data.get("location", "").strip()
    report_type = data.get("report_type", "").strip().lower()

    required_fields = {
    "title": title,
    "description": description,
    "category": category,
    "location": location
    }

    missing_fields = [
        field for field, value in required_fields.items()
        if not value
    ]

    if missing_fields:
        return jsonify({
            "success": False,
            "message": "Please fill all required fields.",
            "missing_fields": missing_fields
        }), 400

    if report_type not in ["lost", "found"]:
        return jsonify({
            "success": False,
            "message": "Report type must be lost or found."
        }), 400

    image_name = None
    image_file = request.files.get("image")

    if image_file and image_file.filename:

        if image_file.content_length and image_file.content_length > MAX_IMAGE_SIZE:
            return jsonify({
                "success": False,
                "message": "Image must be smaller than 5 MB."
            }), 400

        extension = image_file.filename.rsplit(".", 1)[-1].lower()

        if "." not in image_file.filename or extension not in ALLOWED_EXTENSIONS:
            return jsonify({
                "success": False,
                "message": "Unsupported image format."
            }), 400

        image_bytes = image_file.read()

        if len(image_bytes) > MAX_IMAGE_SIZE:
            return jsonify({
                "success": False,
                "message": "Image must be smaller than 5 MB."
            }), 400

        try:
            image = Image.open(BytesIO(image_bytes))
            image.verify()
        except (UnidentifiedImageError, OSError):
            return jsonify({
                "success": False,
                "message": "Invalid image file."
            }), 400

        image_name = f"{uuid.uuid4().hex}.{extension}"

        upload_folder = current_app.config["UPLOAD_FOLDER"]
        os.makedirs(upload_folder, exist_ok=True)

        image_path = os.path.join(upload_folder, image_name)

        with open(image_path, "wb") as file:
            file.write(image_bytes)

    user_id = get_jwt_identity()
    user = db.session.get(User, int(user_id))

    if not user:
        return jsonify({
            "success": False,
            "message": "User not found."
        }), 404

    report = Report(
        title=title,
        description=description,
        category=category,
        color=color or None,
        brand=brand or None,
        location=location,
        image=image_name,
        report_type=report_type,
        user_id=user.id
    )

    try:
        db.session.add(report)
        db.session.commit()
    except Exception:
        db.session.rollback()

        if image_name:
            image_path = os.path.join(
                current_app.config["UPLOAD_FOLDER"],
                image_name
            )
            if os.path.exists(image_path):
                os.remove(image_path)

        return jsonify({
            "success": False,
            "message": "Could not save report."
        }), 500

    return jsonify({
        "success": True,
        "message": "Report submitted successfully!",
        "report": report.to_dict()
    }), 201
    
 
#get 
@reports_bp.route("/", methods=["GET"])
@jwt_required()
def get_reports():
    reports = Report.query.order_by(
        Report.created_at.desc()
    ).all()

    return jsonify({
        "success": True,
        "count": len(reports),
        "reports": [report.to_dict() for report in reports]
    }), 200


@reports_bp.route("/matches", methods=["GET"])
@jwt_required()
def get_ai_matches():
    lost_reports = Report.query.filter_by(
        report_type="lost",
        status="active"
    ).all()

    found_reports = Report.query.filter_by(
        report_type="found",
        status="active"
    ).all()

    matches = []

    for lost in lost_reports:
        for found in found_reports:

            result = calculate_similarity(lost, found)

            if result["score"] >= 40:
                matches.append({
                    "lost_report": lost.to_dict(),
                    "found_report": found.to_dict(),
                    "similarity_score": result["score"],
                    "matched_factors": result["matched_factors"]
                })

    matches.sort(
        key=lambda item: item["similarity_score"],
        reverse=True
    )

    return jsonify({
        "success": True,
        "count": len(matches),
        "matches": matches
    }), 200
    
    
@reports_bp.route("/uploads/<path:filename>", methods=["GET"])
def get_uploaded_image(filename):
    return send_from_directory(
        current_app.config["UPLOAD_FOLDER"],
        filename
    )