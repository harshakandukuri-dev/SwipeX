from sqlalchemy.orm import Session

from app.models.notification import Notification, NotificationType


def notify(
    db: Session,
    user_id: int,
    type: NotificationType,
    title: str,
    message: str,
    link: str = "",
) -> Notification:
    """Create a notification row. Caller is responsible for db.commit() —
    this lets it ride along in the same transaction as the triggering action."""
    n = Notification(user_id=user_id, type=type, title=title, message=message, link=link)
    db.add(n)
    return n
