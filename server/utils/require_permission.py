from functools import wraps
from flask import abort, g


def require_permission(code):
    def decorator(fn):

        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = getattr(g, "current_user", None)

            if user is None:
                abort(401)

            if not user.has_permission(code):
                abort(403)

            return fn(*args, **kwargs)

        return wrapper

    return decorator


# @requests_bp.route("/", methods=["POST"])
# @require_permission("requests.create")
# def create_request():
