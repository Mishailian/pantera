
from secrets import token_hex

from extensions import db
from models.user.user import User
from models.user.role import Role


class AuthService:

    @staticmethod
    def _get_role_or_raise(role_name: str) -> Role:
        role = Role.query.filter_by(name=role_name).first()

        if not role:
            raise ValueError(
                f"Role '{role_name}' not found. "
                "Run 'flask seed-roles' first."
            )

        return role

    @staticmethod
    def create_user(
        password,
        full_name,
        role_name,
        number,
        is_active=True,
        commit=True,
    ):
        if not isinstance(password, str) or not password:
            raise ValueError("password is required")

        if not isinstance(full_name, str) or not full_name.strip():
            raise ValueError("full_name is required")

        if not isinstance(role_name, str) or not role_name.strip():
            raise ValueError("role_name is required")

        if not isinstance(number, str) or not number.strip():
            raise ValueError("number is required")

        full_name = full_name.strip()
        role_name = role_name.strip()
        number = number.strip()

        if User.query.filter_by(number=number).first():
            raise ValueError(
                "Пользователь с таким номером телефона уже существует"
            )

        selected_role = AuthService._get_role_or_raise(role_name)

        if selected_role.name == "admin":
            raise ValueError(
                "admin role is not available for self-registration"
            )

        user = User(
            full_name=full_name,
            number=number,
            token=token_hex(32) if is_active else None,
            is_active=is_active,
            role=selected_role,
        )

        user.set_password(password)

        try:
            db.session.add(user)
            db.session.flush()

            if commit:
                db.session.commit()

        except Exception:
            db.session.rollback()
            raise

        return user

    @staticmethod
    def authenticate_user(number, password):
        if not number or not password:
            return None

        user = User.query.filter_by(number=number).first()

        if not user:
            return None

        if not user.check_password(password):
            return None

        if not user.is_active:
            return None

        if not user.token:
            user.token = token_hex(32)
            db.session.commit()

        return user

    @staticmethod
    def get_users():
        return User.query.order_by(User.id.asc()).all()

    @staticmethod
    def get_user_by_id(user_id):
        return db.session.get(User, user_id)

    @staticmethod
    def assign_role(actor, target_user_id: int, role_name: str):
        if not actor or not actor.is_admin():
            raise PermissionError("Only admin can assign roles")

        target_user = db.session.get(User, target_user_id)

        if not target_user:
            raise ValueError(f"User {target_user_id} not found")

        role = Role.query.filter_by(name=role_name).first()

        if not role:
            raise ValueError(f"Role '{role_name}' not found")

        target_user.role = role
        db.session.commit()

        return target_user

    @staticmethod
    def get_user_by_token(token):
        if not token:
            return None

        return User.query.filter_by(
            token=token,
            is_active=True,
        ).first()

