
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app import db
from app.models import Claim, Report

claims_bp = Blueprint("claims", __name__, url_prefix="/api/claims")


# Submit an ownership claim
@claims_bp.route("/", methods=["POST"])
@jwt_required()
def submit_claim():
    user_id = int(get_jwt_identity())

    data = request.get_json()

    if not data:
        return jsonify({
            "success": False,
            "message": "Request body is required"
        }), 400

    report_id = data.get("report_id")
    message = data.get("message", "").strip()

    if not report_id or not message:
        return jsonify({
            "success": False,
            "message": "Report ID and claim message are required"
        }), 400

    report = db.session.get(Report, report_id)

    if not report or report.report_type != "found":
        return jsonify({
            "success": False,
            "message": "Found item not available"
        }), 404

    if report.status != "active":
        return jsonify({
            "success": False,
            "message": "This item is no longer available for claims"
        }), 400

    if report.user_id == user_id:
        return jsonify({
            "success": False,
            "message": "You cannot claim your own report"
        }), 400

    existing_claim = Claim.query.filter_by(
        report_id=report_id,
        user_id=user_id,
        status="pending"
    ).first()

    if existing_claim:
        return jsonify({
            "success": False,
            "message": "You already have a pending claim for this item"
        }), 409

    claim = Claim(
        report_id=report_id,
        user_id=user_id,
        message=message
    )

    db.session.add(claim)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Claim submitted successfully",
        "claim": claim.to_dict()
    }), 201


# View claims submitted by the logged-in student
@claims_bp.route("/my", methods=["GET"])
@jwt_required()
def my_claims():
    user_id = int(get_jwt_identity())

    claims = Claim.query.filter_by(
        user_id=user_id
    ).order_by(Claim.created_at.desc()).all()

    return jsonify({
        "success": True,
        "claims": [claim.to_dict() for claim in claims]
    }), 200


@claims_bp.route("/<int:claim_id>/confirm-recovery", methods=["POST"])
@jwt_required()
def confirm_recovery(claim_id):

    user_id = int(get_jwt_identity())

    claim = db.session.get(Claim, claim_id)

    if not claim:
        return jsonify({
            "success": False,
            "message": "Claim not found"
        }), 404

    # Only the claimant can confirm receiving the item
    if claim.user_id != user_id:
        return jsonify({
            "success": False,
            "message": "You are not authorized to confirm this claim"
        }), 403

    # Only approved claims can be confirmed
    if claim.status != "approved":
        return jsonify({
            "success": False,
            "message": "Your claim must be approved first"
        }), 400

    claim.recovery_confirmed = True
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Recovery confirmation submitted successfully"
    }), 200