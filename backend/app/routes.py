from flask import Blueprint, jsonify, request
from psycopg.rows import dict_row

from .models import get_db_connection


main = Blueprint("main", __name__)


# Application health check
@main.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "service": "soc-backend"
    }), 200


# Database readiness check
@main.route("/ready", methods=["GET"])
def readiness():
    try:
        with get_db_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()

        return jsonify({
            "status": "ready",
            "database": "connected"
        }), 200

    except Exception:
        return jsonify({
            "status": "not_ready",
            "database": "disconnected"
        }), 503


# Retrieve all alerts
@main.route("/alerts", methods=["GET"])
def get_alerts():

    try:
        with get_db_connection() as connection:
            with connection.cursor(row_factory=dict_row) as cursor:

                cursor.execute("""
                    SELECT *
                    FROM alerts
                    ORDER BY created_at DESC
                """)

                alerts = cursor.fetchall()

        return jsonify(alerts), 200

    except Exception:
        return jsonify({"error": "Unable to retrieve alerts"}), 500


# Retrieve a specific alert
@main.route("/alerts/<int:alert_id>", methods=["GET"])
def get_alert(alert_id):

    try:
        with get_db_connection() as connection:
            with connection.cursor(row_factory=dict_row) as cursor:

                cursor.execute(
                    "SELECT * FROM alerts WHERE id = %s",
                    (alert_id,)
                )

                alert = cursor.fetchone()

        if not alert:
            return jsonify({"error": "Alert not found"}), 404

        return jsonify(alert), 200

    except Exception:
        return jsonify({"error": "Unable to retrieve alert"}), 500


# Create a new alert
@main.route("/alerts", methods=["POST"])
def create_alert():

    data = request.get_json(silent=True) or {}

    user_id = data.get("user_id")
    title = data.get("title")
    severity = data.get("severity")
    description = data.get("description")
    source = data.get("source")

    if not isinstance(user_id, int) or isinstance(user_id, bool) or user_id <= 0:
        return jsonify({"error": "Valid user_id is required"}), 400

    if not isinstance(title, str) or not title.strip():
        return jsonify({"error": "Alert title is required"}), 400

    if severity not in ["critical", "high", "medium", "low"]:
        return jsonify({"error": "Invalid severity"}), 400

    try:
        with get_db_connection() as connection:
            with connection.cursor(row_factory=dict_row) as cursor:

                cursor.execute("""
                    INSERT INTO alerts
                    (user_id, title, description, severity, source)
                    VALUES (%s, %s, %s, %s, %s)
                    RETURNING *
                """, (
                    user_id,
                    title.strip(),
                    description,
                    severity,
                    source
                ))

                alert = cursor.fetchone()

        return jsonify(alert), 201

    except Exception:
        return jsonify({"error": "Unable to create alert. Check user_id and database."}), 400


# Update alert status
@main.route("/alerts/<int:alert_id>", methods=["PATCH"])
def update_alert(alert_id):

    data = request.get_json(silent=True) or {}

    status = data.get("status")

    if status not in ["new", "investigating", "closed"]:
        return jsonify({"error": "Invalid alert status"}), 400

    try:
        with get_db_connection() as connection:
            with connection.cursor(row_factory=dict_row) as cursor:

                cursor.execute("""
                    UPDATE alerts
                    SET status = %s,
                        updated_at = CURRENT_TIMESTAMP
                    WHERE id = %s
                    RETURNING *
                """, (status, alert_id))

                alert = cursor.fetchone()

        if not alert:
            return jsonify({"error": "Alert not found"}), 404

        return jsonify(alert), 200

    except Exception:
        return jsonify({"error": "Unable to update alert"}), 500


# Delete an alert
@main.route("/alerts/<int:alert_id>", methods=["DELETE"])
def delete_alert(alert_id):

    try:
        with get_db_connection() as connection:
            with connection.cursor() as cursor:

                cursor.execute("""
                    DELETE FROM alerts
                    WHERE id = %s
                    RETURNING id
                """, (alert_id,))

                deleted = cursor.fetchone()

        if not deleted:
            return jsonify({"error": "Alert not found"}), 404

        return jsonify({
            "message": "Alert deleted successfully",
            "id": deleted[0]
        }), 200

    except Exception:
        return jsonify({"error": "Unable to delete alert"}), 500


# Dashboard statistics
@main.route("/stats", methods=["GET"])
def get_stats():

    try:
        with get_db_connection() as connection:
            with connection.cursor(row_factory=dict_row) as cursor:

                cursor.execute("""
                    SELECT
                        COUNT(*) AS total,
                        COUNT(*) FILTER (WHERE severity = 'critical') AS critical,
                        COUNT(*) FILTER (WHERE severity = 'high') AS high,
                        COUNT(*) FILTER (WHERE severity = 'medium') AS medium,
                        COUNT(*) FILTER (WHERE severity = 'low') AS low,
                        COUNT(*) FILTER (WHERE status = 'new') AS new,
                        COUNT(*) FILTER (WHERE status = 'investigating') AS investigating,
                        COUNT(*) FILTER (WHERE status = 'closed') AS closed
                    FROM alerts
                """)

                stats = cursor.fetchone()

        return jsonify(stats), 200

    except Exception:
        return jsonify({"error": "Unable to retrieve statistics"}), 500
