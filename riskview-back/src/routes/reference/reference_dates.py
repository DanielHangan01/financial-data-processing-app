from typing import List

from fastapi_cache import FastAPICache
from sqlalchemy import select
from fastapi import HTTPException, Query, Depends, APIRouter
from sqlalchemy.orm import Session
from enum import Enum

from src.auth import require_roles
from src.enums import UserRole
from src.database.models import (
    RiskReturnMetric,
    EquityCompositeReturnDecomposition,
    CapmReturnDecomposition,
    FixedIncomeReturnDecomposition,
)
from datetime import date
from src.database.models import ReferenceDate
from src.database.database import get_db
from src.routes.update_history import log_explanatory_text_update
from fastapi_cache.decorator import cache

from src.schemas.requests import SetExplanatoryTextRequest

router = APIRouter()


class Page(Enum):
    RISK_RETURN = "risk-return"
    CORE_EQUITY = "core-equity"
    NON_CORE_EQUITY = "non-core-equity"
    FIXED_INCOME = "fixed-income"


model_map = {
    Page.RISK_RETURN: RiskReturnMetric,
    Page.CORE_EQUITY: EquityCompositeReturnDecomposition,
    Page.NON_CORE_EQUITY: CapmReturnDecomposition,
    Page.FIXED_INCOME: FixedIncomeReturnDecomposition,
}


@router.get("/api/reference-dates", status_code=200, response_model=List[date])
@cache(expire=60, namespace="reference-dates")
async def get_reference_dates(page: Page = Query(...), db: Session = Depends(get_db)):
    reference_dates = await fetch_reference_dates(page, db)
    return reference_dates


async def fetch_reference_dates(page: Page, db: Session) -> List[date]:
    model = model_map[page]
    query = select(ReferenceDate.date).where(
        ReferenceDate.id.in_(select(model.reference_date_id))
    )
    reference_dates = db.execute(query)
    formatted_dates = [reference_date for (reference_date,) in reference_dates]
    return formatted_dates


@router.get("/api/reference-date/explanatory-text", status_code=200)
@cache(expire=60, namespace="explanatory-text")
async def get_explanatory_text(
    reference_date: date = Query(
        ..., description="The reference date in YYYY-MM-DD format."
    ),
    session: Session = Depends(get_db),
):
    reference_date_obj = (
        session.query(ReferenceDate).filter_by(date=reference_date).first()
    )
    if not reference_date_obj:
        raise HTTPException(
            status_code=404, detail="No reference date found for the given date."
        )
    if not reference_date_obj.explanatory_text:
        raise HTTPException(
            status_code=404,
            detail="No explanatory text found for the given reference date.",
        )
    return {"explanatory_text": reference_date_obj.explanatory_text}


@router.put("/api/reference-date/explanatory-text", status_code=200)
async def set_explanatory_text(
    data: SetExplanatoryTextRequest,
    session: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    reference_date_obj = (
        session.query(ReferenceDate).filter_by(date=data.reference_date).first()
    )

    if reference_date_obj:
        reference_date_obj.explanatory_text = data.explanatory_text
    else:
        reference_date_obj = ReferenceDate(
            date=data.reference_date, explanatory_text=data.explanatory_text
        )
        session.add(reference_date_obj)
    await log_explanatory_text_update(
        session, reference_date_obj.date, current_user=current_user
    )
    session.commit()

    await FastAPICache.clear()

    return {"message": "Explanatory text set successfully."}
