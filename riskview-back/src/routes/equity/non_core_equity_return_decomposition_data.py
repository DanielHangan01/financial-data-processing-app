from datetime import date
from typing import List

from fastapi import HTTPException, Query, Depends
from sqlalchemy import literal, func
from sqlalchemy.orm import Session

from src.database.database import get_db
from src.importers.import_utils import verify_reference_date_existence
from src.database.models import CapmReturnDecomposition, Asset
from io import BytesIO
from fastapi.responses import FileResponse
import pandas as pd

from src.schemas.responses import CapmReturnDecompositionResponse


async def get_non_core_return_decomposition_data(
    reference_date: date,
    return_type: str,
    time_horizon: int = Query(10, ge=1, le=10),
    db: Session = Depends(get_db),
    only_visible: bool = True,
) -> List[CapmReturnDecompositionResponse]:
    reference_date_obj = await verify_reference_date_existence(db, reference_date)
    await _verify_time_horizon_data_exist_for_decomposition(db, time_horizon)
    reference_date_id = reference_date_obj.id

    query = (
        db.query(
            CapmReturnDecomposition.asset_id.label("asset_id"),
            func.avg(CapmReturnDecomposition.risk_free_rate).label("risk_free_rate"),
            func.avg(CapmReturnDecomposition.beta).label("beta"),
            func.avg(CapmReturnDecomposition.risk_premium).label("risk_premium"),
            func.avg(CapmReturnDecomposition.expected_return).label("expected_return"),
            Asset.name.label("asset"),
            Asset.currency.label("currency"),
        )
        .join(Asset, Asset.id == CapmReturnDecomposition.asset_id)
        .filter(
            CapmReturnDecomposition.reference_date_id == literal(reference_date_id),
            CapmReturnDecomposition.year_index >= 1,
            CapmReturnDecomposition.year_index <= time_horizon,
        )
    )

    if only_visible:
        query = query.filter(Asset.visible)

    non_core_equity_return = query.group_by(
        CapmReturnDecomposition.asset_id, Asset.name, Asset.currency
    ).all()

    if not non_core_equity_return:
        raise HTTPException(
            status_code=404,
            detail="data for a given reference date/asset cannot be found",
        )

    if return_type == "xlsx":
        return await generate_xlsx(non_core_equity_return)

    response_data = [
        CapmReturnDecompositionResponse(
            asset=row.asset,
            currency=row.currency,
            risk_free_rate=row.risk_free_rate,
            beta=row.beta,
            risk_premium=row.risk_premium,
            expected_return=row.expected_return,
        )
        for row in non_core_equity_return
    ]

    return response_data


async def _verify_time_horizon_data_exist_for_decomposition(
    session: Session, time_horizon: int
):
    less_year_index_count = (
        session.query(
            CapmReturnDecomposition.asset_id,
            CapmReturnDecomposition.reference_date_id,
            func.count(CapmReturnDecomposition.year_index.distinct()).label(
                "year_count"
            ),
        )
        .group_by(
            CapmReturnDecomposition.asset_id,
            CapmReturnDecomposition.reference_date_id,
        )
        .having(
            func.count(CapmReturnDecomposition.year_index.distinct()) < time_horizon
        )
        .all()
    )

    if less_year_index_count:
        raise HTTPException(status_code=404, detail="only partial data is available")


async def generate_xlsx(data):
    df = pd.DataFrame(
        [
            {
                "Asset": row.asset,
                "Currency": row.currency,
                "Risk-Free Rate": row.risk_free_rate,
                "Beta": row.beta,
                "Risk Premium": row.risk_premium,
                "Expected Return": row.expected_return,
            }
            for row in data
        ]
    )

    output = BytesIO()
    with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
        df.to_excel(writer, index=False, sheet_name="Non Core Equity Return")

    output.seek(0)

    temp_filename = "non_core_equity_return.xlsx"
    with open(temp_filename, "wb") as f:
        f.write(output.read())

    return FileResponse(
        temp_filename,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": "attachment; filename=non_core_equity_return.xlsx"
        },
    )
