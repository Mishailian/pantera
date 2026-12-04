
from secrets import token_hex

from flask import (
    Blueprint,
    current_app,
    jsonify,
    request,
)

from extensions import db

from models.user.role import Role
from models.user.user import User
from models.user.roleChangeRequest import RoleChangeRequest

from services.auth_service import AuthService

from utils.serializers import (
    serialize_many,
    serialize_role,
    serialize_user,
)


auth_bp = Blueprint(
    "auth",
    __name__,
    url_prefix="/api/v1/auth",
)


# Только эти роли разрешено запрашивать
# через самостоятельную регистрацию.
SELF_REGISTRATION_ROLES = {
    "supply_manager",
    "rezo_department",
    "it_department",
}


# Для каждой разрешённой роли требуется
# подтверждение руководителя отдела.
ROLES_REQUIRING_APPROVAL = {
    "supply_manager",
    "rezo_department",
    "it_department",
}


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Некорректный JSON",
        }), 400

    number = data.get("number")
    password = data.get("password")

    if (
        not isinstance(number, str)
        or not isinstance(password, str)
    ):
        return jsonify({
            "error": "Номер и пароль обязательны",
        }), 400

    number = number.strip()

    if not number or not password:
        return jsonify({
            "error": "Номер и пароль обязательны",
        }), 400

    user = User.query.filter_by(
        number=number,
    ).first()

    if not user or not user.check_password(password):
        return jsonify({
            "error": "Неверный номер или пароль",
        }), 401

    if not user.is_active:
        return jsonify({
            "error": (
                "Аккаунт ожидает подтверждения. "
                "Обратитесь к начальнику отдела "
                "или администратору."
            ),
            "pending": True,
        }), 403

    if not user.token:
        user.token = token_hex(32)

        try:
            db.session.commit()
        except Exception:
            db.session.rollback()
            raise

    return jsonify({
        "token": user.token,
        "user": serialize_user(user),
    }), 200


@auth_bp.get("/registration-roles")
def registration_roles():
    roles = (
        Role.query
        .filter(
            Role.name.in_(
                SELF_REGISTRATION_ROLES
            )
        )
        .order_by(
            Role.description.asc()
        )
        .all()
    )

    return jsonify(
        serialize_many(
            roles,
            serialize_role,
        )
    ), 200


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "error": "Некорректный JSON",
        }), 400

    role_name = data.get("role_name")
    password = data.get("password")
    full_name = data.get("full_name")
    number = data.get("number")

    if not all(
        isinstance(value, str)
        for value in (
            role_name,
            password,
            full_name,
            number,
        )
    ):
        return jsonify({
            "error": "Некорректные данные регистрации",
        }), 400

    role_name = role_name.strip()
    full_name = full_name.strip()
    number = number.strip()

    if not all((
        role_name,
        password,
        full_name,
        number,
    )):
        return jsonify({
            "error": "Заполните все обязательные поля",
        }), 400

    if (len(full_name) > 200):
        return jsonify({
            "error": "Проверьте длину введённых данных",
        }), 400

    if role_name not in SELF_REGISTRATION_ROLES:
        return jsonify({
            "error": (
                "Для этой роли самостоятельная "
                "регистрация недоступна"
            ),
        }), 403

    role = Role.query.filter_by(
        name=role_name,
    ).first()

    if not role:
        return jsonify({
            "error": "Выбранная роль не существует",
        }), 400

    requires_approval = (
        role_name in ROLES_REQUIRING_APPROVAL
    )

    try:
        user = AuthService.create_user(
            password=password,
            full_name=full_name,
            role_name=role_name,
            number=number,
            is_active=not requires_approval,
            commit=False,
        )

        if requires_approval:
            approval_request = RoleChangeRequest(
                user_id=user.id,
                requested_role=role_name,
                status="pending",
                request_type="registration",
            )

            db.session.add(approval_request)

        db.session.commit()

        if requires_approval:
            return jsonify({
                "pending": True,
                "message": (
                    "Аккаунт создан и ожидает "
                    "подтверждения начальником отдела."
                ),
            }), 202

        return jsonify({
            "token": user.token,
            "user": serialize_user(user),
        }), 201

    except ValueError as error:
        db.session.rollback()

        return jsonify({
            "error": str(error),
        }), 400

    except Exception:
        db.session.rollback()

        current_app.logger.exception(
            "Registration failed"
        )

        return jsonify({
            "error": "Ошибка регистрации",
        }), 500

