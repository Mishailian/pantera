"""Единый справочник статусов и подписей заявок для Flask и клиентского UI.

Ключи являются частью API/БД: изменять их без миграции нельзя.
Для переименования текста меняй только `label`.
"""

REQUEST_STATUSES = {
    "undeclared": {"label": "Без подписи", "tone": "amber"},
    "active": {"label": "В работе", "tone": "blue"},
    "archived": {"label": "Завершена", "tone": "emerald"},
}

ITEM_STATUSES = {
    "in_progress": {"label": "В работе", "tone": "blue"},
    "done": {"label": "Выполнено", "tone": "emerald"},
    "rejected": {"label": "Отклонено", "tone": "rose"},
    "on_payment": {"label": "На оплате", "tone": "amber"},
    "in_manufacture": {"label": "В производстве", "tone": "violet"},
    "on_the_way": {"label": "В пути", "tone": "sky"},
}

DEPARTMENTS = {
    "supply": {"label": "Снабжение"},
    "rezo": {"label": "РЕЗО"},
}


def get_request_catalog():
    """JSON-сериализуемый справочник для GET /requests/catalog."""
    return {
        "request_statuses": REQUEST_STATUSES,
        "item_statuses": ITEM_STATUSES,
        "departments": DEPARTMENTS,
    }

