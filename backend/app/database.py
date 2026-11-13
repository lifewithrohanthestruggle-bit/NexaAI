from datetime import date
from decimal import Decimal

from sqlalchemy import Engine, create_engine, func, select, text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.config import DATABASE_URL
from app.models import Agent, AgentTask, Base, Client, Opportunity, Payment, Project


engine: Engine | None = None
if DATABASE_URL:
    engine = create_engine(
        DATABASE_URL,
        pool_pre_ping=True,
        connect_args={"connect_timeout": 3} if DATABASE_URL.startswith("postgresql") else {},
    )


def initialize_database() -> None:
    if engine is None:
        return
    try:
        Base.metadata.create_all(engine)
    except SQLAlchemyError:
        pass


def check_database() -> tuple[dict, dict | None]:
    if engine is None:
        return {"status": "not_configured"}, None
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"status": "connected"}, read_dashboard_metrics(engine)
    except SQLAlchemyError:
        return {"status": "unavailable"}, None


def read_dashboard_metrics(db_engine: Engine) -> dict:
    today = date.today()
    month_start = today.replace(day=1)
    with Session(db_engine) as session:
        return {
            "agent_count": session.scalar(select(func.count()).select_from(Agent)) or 0,
            "active_tasks": session.scalar(select(func.count()).select_from(AgentTask).where(AgentTask.status == "running")) or 0,
            "active_projects": session.scalar(select(func.count()).select_from(Project).where(Project.status == "active")) or 0,
            "open_opportunities": session.scalar(select(func.count()).select_from(Opportunity).where(Opportunity.status == "open")) or 0,
            "payments_this_month": float(
                session.scalar(
                    select(func.coalesce(func.sum(Payment.amount), Decimal("0.00"))).where(
                        Payment.status == "paid",
                        Payment.paid_on >= month_start,
                        Payment.paid_on <= today,
                    )
                )
                or 0
            ),
            "client_satisfaction_pct": _optional_float(
                session.scalar(select(func.avg(Client.satisfaction_pct)).where(Client.satisfaction_pct.is_not(None)))
            ),
        }


def _optional_float(value: float | None) -> float | None:
    return float(value) if value is not None else None
