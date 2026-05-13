from typing import Optional

from fastapi import APIRouter, HTTPException, Query, Depends
from datetime import date
from sqlalchemy.orm import Session
from sqlalchemy import func

from src.auth import require_roles, get_current_user
from src.database.database import get_db
from src.enums import UserRole
from src.database.models import Asset, EquityCompositeReturnDecomposition
from src.schemas.responses import CoreEquityDecompositionResponse
from src.importers.import_utils import verify_reference_date_existence
from fastapi_cache.decorator import cache
from io import BytesIO
import pandas as pd
from fastapi.responses import FileResponse

router = APIRouter()


@router.get(
    "/api/core-equity-return",
    status_code=200,
)
@cache(expire=60, namespace="core-equity-return")
async def get_core_equity_return(
    reference_date: date,
    time_horizon: int = Query(10, ge=1, le=80),
    return_type: str = Query("json", enum=["json", "xlsx"]),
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

    reference_date_record = await verify_reference_date_existence(db, reference_date)
    await verify_time_horizon_data_exist(db, time_horizon)

    query = (
        db.query(
            Asset.name.label("asset"),
            Asset.currency,
            Asset.id.label("asset_id"),
            func.avg(EquityCompositeReturnDecomposition.income_yield).label(
                "income_yield"
            ),
            func.avg(EquityCompositeReturnDecomposition.economic_growth).label(
                "economic_growth"
            ),
            func.avg(EquityCompositeReturnDecomposition.pe_return).label("pe_return"),
            func.avg(
                EquityCompositeReturnDecomposition.income_yield
                + EquityCompositeReturnDecomposition.economic_growth
                + EquityCompositeReturnDecomposition.pe_return
            ).label("total_return"),
        )
        .join(
            EquityCompositeReturnDecomposition,
            Asset.id == EquityCompositeReturnDecomposition.asset_id,
        )
        .filter(
            EquityCompositeReturnDecomposition.reference_date_id
            == reference_date_record.id,
            EquityCompositeReturnDecomposition.year_index <= time_horizon,
        )
    )

    if visible_only:
        query = query.filter(Asset.visible)

    data = query.group_by(
        Asset.name,
        Asset.currency,
        Asset.id,
    ).all()

    if not data:
        raise HTTPException(
            status_code=404,
            detail=f"No decomposition data found for reference date '{reference_date}'.",
        )

    if return_type == "xlsx":
        response_xslx = await generate_xlsx(data)
        return response_xslx

    response = [
        CoreEquityDecompositionResponse(
            asset=row.asset,
            currency=row.currency,
            asset_id=row.asset_id,
            income_yield=row.income_yield,
            economic_growth=row.economic_growth,
            pe_return=row.pe_return,
            total_return=row.total_return,
        )
        for row in data
    ]

    return response


async def verify_time_horizon_data_exist(session: Session, time_horizon: int):
    less_year_index_count = (
        session.query(
            EquityCompositeReturnDecomposition.asset_id,
            EquityCompositeReturnDecomposition.reference_date_id,
            func.count(EquityCompositeReturnDecomposition.year_index.distinct()).label(
                "year_count"
            ),
        )
        .group_by(
            EquityCompositeReturnDecomposition.asset_id,
            EquityCompositeReturnDecomposition.reference_date_id,
        )
        .having(
            func.count(EquityCompositeReturnDecomposition.year_index.distinct())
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
                "Income Yield": row.income_yield,
                "Economic Growth": row.economic_growth,
                "PE Return": row.pe_return,
                "Total Return": row.total_return,
            }
            for row in data
        ]
    )

    output = BytesIO()
    with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
        df.to_excel(writer, index=False, sheet_name="Core Equity Return")

    output.seek(0)

    temp_filename = "core_equity_return.xlsx"
    with open(temp_filename, "wb") as f:
        f.write(output.read())

    return FileResponse(
        temp_filename,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=core_equity_return.xlsx"},
    )
