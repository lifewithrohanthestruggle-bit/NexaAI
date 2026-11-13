from datetime import date
from decimal import Decimal

from sqlalchemy import create_engine
from sqlalchemy.orm import Session
from sqlalchemy.pool import StaticPool

from app.database import read_dashboard_metrics
from app.models import Agent, AgentTask, Base, Client, Opportunity, Payment, Project


def test_dashboard_metrics_are_read_from_database():
    engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        session.add_all(
            [
                Agent(name="Creative", status="ready"),
                AgentTask(status="running"),
                Project(status="active"),
                Opportunity(status="open"),
                Payment(amount=Decimal("125.50"), status="paid", paid_on=date.today()),
                Client(satisfaction_pct=94.0),
            ]
        )
        session.commit()

    metrics = read_dashboard_metrics(engine)
    assert metrics == {
        "agent_count": 1,
        "active_tasks": 1,
        "active_projects": 1,
        "open_opportunities": 1,
        "payments_this_month": 125.5,
        "client_satisfaction_pct": 94.0,
    }


def test_dashboard_metrics_return_zero_counts_for_empty_database():
    engine = create_engine("sqlite://", poolclass=StaticPool)
    Base.metadata.create_all(engine)
    metrics = read_dashboard_metrics(engine)
    assert metrics["agent_count"] == 0
    assert metrics["payments_this_month"] == 0.0
    assert metrics["client_satisfaction_pct"] is None
