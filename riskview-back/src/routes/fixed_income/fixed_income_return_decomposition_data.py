from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import func
from fastapi import Depends

from src.auth import require_roles, get_current_user
from src.database.database import get_db
from src.enums import UserRole
from src.database.models import Asset, FixedIncomeReturnDecomposition
from fastapi_cache.decorator import cache
from src.importers.import_utils import verify_reference_date_existence
import pandas as pd
from fastapi.responses import FileResponse
from io import BytesIO

from src.schemas.responses import FixedIncomeReturnResponse

router = APIRouter()


@router.get(
    "/api/fixed-income-return",
    status_code=200,
)
@cache(expire=60, namespace="fixed-income-return")
async def get_fixed_income_return(
    reference_date: date,  # Required
    time_horizon: int = Query(10, ge=1, le=10),  # Optional, default is 10
    return_type: str = Query("json", enum=["json", "xlsx"]),  # New query parameter
    db: Session = Depends(get_db),
    current_user: Optional[dict] = Depends(get_current_user),
):
    try:
        require_roles(UserRole.POWER_USER, UserRole.MAINTAINER)(current_user)
        visible_only = False
    except HTTPException as e:
        if e.status_code == 403:
            visible_only = True
        else:
            raise

    try:
        reference_date_obj = await verify_reference_date_existence(db, reference_date)
        await verify_time_horizon_data_exist(db, time_horizon)
        # Query the fixed income decomposition data
        query = (
            db.query(
                Asset.name.label("asset"),
                Asset.currency,
                func.avg(FixedIncomeReturnDecomposition.carry).label("carry"),
                func.avg(FixedIncomeReturnDecomposition.rolldown).label("rolldown"),
                func.avg(FixedIncomeReturnDecomposition.curve_change).label(
                    "curve_change"
                ),
                func.avg(FixedIncomeReturnDecomposition.expected_loss).label(
                    "expected_loss"
                ),
                func.avg(FixedIncomeReturnDecomposition.fx_return).label("fx_return"),
                func.avg(
                    FixedIncomeReturnDecomposition.carry
                    + FixedIncomeReturnDecomposition.rolldown
                    + FixedIncomeReturnDecomposition.curve_change
                    + FixedIncomeReturnDecomposition.expected_loss
                    + FixedIncomeReturnDecomposition.fx_return
                ).label("total_return"),
            )
            .join(
                FixedIncomeReturnDecomposition,
                Asset.id == FixedIncomeReturnDecomposition.asset_id,
            )
            .filter(
                FixedIncomeReturnDecomposition.reference_date_id
                == reference_date_obj.id,
                FixedIncomeReturnDecomposition.year_index <= time_horizon,
            )
        )

        if visible_only:
            query = query.filter(Asset.visible)

        data = query.group_by(
            Asset.name,
            Asset.currency,
        ).all()

        if not data:
            raise HTTPException(
                status_code=404,
                detail=f"No fixed income return decomposition data found for reference date '{reference_date}'.",
            )

        if return_type == "xlsx":
            response_xlsx = await generate_xlsx(data)
            return response_xlsx

        response_data = [
            FixedIncomeReturnResponse(
                asset=row.asset,
                currency=row.currency,
                carry=row.carry,
                rolldown=row.rolldown,
                curve_change=row.curve_change,
                expected_loss=row.expected_loss,
                fx_return=row.fx_return,
                total_return=row.total_return,
            )
            for row in data
        ]

        return response_data
    except HTTPException as e:
        raise e


async def verify_time_horizon_data_exist(session: Session, time_horizon: int):
    less_year_index_count = (
        session.query(
            FixedIncomeReturnDecomposition.asset_id,
            FixedIncomeReturnDecomposition.reference_date_id,
            func.count(FixedIncomeReturnDecomposition.year_index.distinct()).label(
                "year_count"
            ),
        )
        .group_by(
            FixedIncomeReturnDecomposition.asset_id,
            FixedIncomeReturnDecomposition.reference_date_id,
        )
        .having(
            func.count(FixedIncomeReturnDecomposition.year_index.distinct())
            < time_horizon
        )
        .all()
    )
    if less_year_index_count:
        raise HTTPException(status_code=404, detail="Partial data is available")


async def generate_xlsx(data):
    df = pd.DataFrame(
        [
            {
                "Asset": row.asset,
                "Currency": row.currency,
                "Carry": row.carry,
                "Rolldown": row.rolldown,
                "Curve Change": row.curve_change,
                "Expected Loss": row.expected_loss,
                "FX Return": row.fx_return,
                "Total Return": row.total_return,
            }
            for row in data
        ]
    )

    output = BytesIO()
    with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
        df.to_excel(writer, index=False, sheet_name="Fixed Income Return")

    output.seek(0)

    temp_filename = "/tmp/fixed_income_return.xlsx"
    with open(temp_filename, "wb") as f:
        f.write(output.read())

    return FileResponse(
        temp_filename,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": "attachment; filename=fixed_income_return.xlsx"
        },
    )
