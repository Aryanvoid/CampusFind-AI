
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask import Blueprint, jsonify, request

from app import db
from app.models import User, Report, Claim

admin_bp = Blueprint(
    "admin",
    __name__,
    url_prefix="/api/admin"
)


@admin_bp.route("/stats", methods=["GET"])
@jwt_required()
def get_admin_stats():

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    # Verify administrator access
    if not user or user.role != "admin":
        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403

    total_reports = Report.query.count()

    pending_claims = Claim.query.filter_by(
        status="pending"
    ).count()

    recovered_items = Report.query.filter_by(
        status="resolved"
    ).count()

    total_users = User.query.count()

    return jsonify({
        "success": True,
        "stats": {
            "total_reports": total_reports,
            "pending_claims": pending_claims,
            "recovered_items": recovered_items,
            "total_users": total_users
        }
    }), 200



@admin_bp.route("/reports", methods=["GET"])
@jwt_required()
def get_all_reports():

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    # Admin authorization
    if not user or user.role != "admin":
        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403

    reports = Report.query.order_by(
        Report.created_at.desc()
    ).all()

    return jsonify({
        "success": True,
        "reports": [report.to_dict() for report in reports]
    }), 200


@admin_bp.route("/recovery-confirmations", methods=["GET"])
@jwt_required()
def get_recovery_confirmations():

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user or user.role != "admin":
        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403

    claims = (
    Claim.query
    .join(Report, Claim.report_id == Report.id)
    .filter(
        Claim.status == "approved",
        Claim.recovery_confirmed == True,
        Report.status == "active"
    )
    .order_by(Claim.created_at.desc())
    .all()
)

    return jsonify({
        "success": True,
        "confirmations": [
            {
                **claim.to_dict(),
                "claimant_name": claim.user.full_name,
                "report": claim.report.to_dict()
            }
            for claim in claims
        ]
    }), 200
    
    
    
@admin_bp.route("/claims/<int:claim_id>/resolve", methods=["POST"])
@jwt_required()
def resolve_claim(claim_id):

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user or user.role != "admin":
        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403

    claim = db.session.get(Claim, claim_id)

    if not claim:
        return jsonify({
            "success": False,
            "message": "Claim not found"
        }), 404

    if claim.status != "approved" or not claim.recovery_confirmed:
        return jsonify({
            "success": False,
            "message": "Student confirmation is required first"
        }), 400

    report = claim.report

    if not report or report.status != "active":
        return jsonify({
            "success": False,
            "message": "Report is not available for resolution"
        }), 400

    report.status = "resolved"
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Report successfully marked as resolved"
    }), 200
    
    
    
@admin_bp.route("/claims", methods=["GET"])
@jwt_required()
def get_all_claims():

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user or user.role != "admin":
        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403

    claims = Claim.query.order_by(
        Claim.created_at.desc()
    ).all()

    return jsonify({
        "success": True,
        "claims": [
            {
                **claim.to_dict(),
                "claimant_name": claim.user.full_name,
                "report_title": claim.report.title
            }
            for claim in claims
        ]
    }), 200
    
    
@admin_bp.route("/claims/<int:claim_id>/status", methods=["PUT"])
@jwt_required()
def update_claim_status(claim_id):

    user_id = int(get_jwt_identity())
    user = db.session.get(User, user_id)

    if not user or user.role != "admin":
        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403

    claim = db.session.get(Claim, claim_id)

    if not claim:
        return jsonify({
            "success": False,
            "message": "Claim not found"
        }), 404

    data = request.get_json(silent=True) or {}
    new_status = data.get("status")

    if new_status not in ["approved", "rejected"]:
        return jsonify({
            "success": False,
            "message": "Invalid claim status"
        }), 400

    if claim.status != "pending":
        return jsonify({
            "success": False,
            "message": "Only pending claims can be updated"
        }), 400

    claim.status = new_status
    db.session.commit()

    return jsonify({
        "success": True,
        "message": f"Claim {new_status} successfully",
        "claim": claim.to_dict()
    }), 200
    
    
    

@admin_bp.route("/users", methods=["GET"])
@jwt_required()
def get_all_users():

    user_id = int(get_jwt_identity())
    admin = db.session.get(User, user_id)

    if not admin or admin.role != "admin":
        return jsonify({
            "success": False,
            "message": "Admin access required"
        }), 403

    users = User.query.order_by(User.created_at.desc()).all()

    return jsonify({
        "success": True,
        "users": [
            {
                "id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "email_type": user.email_type,
                "role": user.role,
                "created_at": user.created_at.isoformat()
                    if user.created_at else None
            }
            for user in users
        ]
    }), 200
