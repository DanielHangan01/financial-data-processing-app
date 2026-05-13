from typing import Optional
from datetime import date
from fastapi import HTTPException
from sqlalchemy import func
from src.enums import RiskReturnTimeInterval
from src.database.database import Session
from src.database.models import Asset, ReferenceDate, RiskReturnMetric
import pandas as pd
from fastapi.responses import FileResponse
from io import BytesIO


def validate_time_horizon(
    time_horizon: Optional[int], time_interval: RiskReturnTimeInterval
) -> int:
    if time_interval == RiskReturnTimeInterval.YEARLY:
        if time_horizon is None:
            return 10
        if time_horizon > 10 or time_horizon < 1:
            raise HTTPException(
                status_code=400,
                detail="time_horizon out of valid range for given time_interval",
            )
    elif time_interval == RiskReturnTimeInterval.MONTHLY:
        if time_horizon is None:
            return 120
        if time_horizon > 120 or time_horizon < 1:
            raise HTTPException(
                status_code=400,
                detail="time_horizon out of valid range for given time_interval",
            )
    else:
        raise ValueError(f"Unhandled time_interval value: {time_interval}")
    return time_horizon


def get_risk_return_data(
    db: Session,
    reference_date: date,
    time_interval: RiskReturnTimeInterval,
    return_type: str,
    time_horizon: int,
    visible_only: bool = True,
):
    query = (
        db.query(
            Asset.name.label("asset"),
            Asset.id.label("asset_id"),
            Asset.asset_class.label("asset_class"),
            Asset.currency.label("currency"),
            func.avg(RiskReturnMetric.mean_return).label("mean_return"),
            func.avg(RiskReturnMetric.mean_volatility).label("mean_volatility"),
            func.avg(RiskReturnMetric.var_1).label("var_1"),
            func.avg(RiskReturnMetric.cvar_1).label("cvar_1"),
            func.avg(RiskReturnMetric.var_5).label("var_5"),
            func.avg(RiskReturnMetric.cvar_5).label("cvar_5"),
        )
        .join(Asset, Asset.id == RiskReturnMetric.asset_id)
        .join(ReferenceDate, RiskReturnMetric.reference_date_id == ReferenceDate.id)
        .filter(
            ReferenceDate.date == reference_date,
            RiskReturnMetric.time_interval == time_interval,
            RiskReturnMetric.time_step <= time_horizon,
        )
    )

    if visible_only:
        query = query.filter(Asset.visible)

    result = query.group_by(
        Asset.id, Asset.name, Asset.asset_class, Asset.currency
    ).all()

    assets = []
    for asset in result:
        assets.append(
            {
                "asset": asset.asset,
                "asset_id": asset.asset_id,
                "asset_class": asset.asset_class,
                "currency": asset.currency,
                "mean_return": asset.mean_return,
                "mean_volatility": asset.mean_volatility,
                "var_1": asset.var_1,
                "cvar_1": asset.cvar_1,
                "var_5": asset.var_5,
                "cvar_5": asset.cvar_5,
            }
        )

    if return_type == "xlsx":
        response_xlsx = generate_xlsx(assets)
        return response_xlsx

    return assets


def generate_xlsx(data):
    df = pd.DataFrame(
        [
            {
                "Asset": row["asset"],
                "Asset Class": row["asset_class"],
                "Currency": row["currency"],
                "Mean Return": row["mean_return"],
                "Mean Volatility": row["mean_volatility"],
                "VaR (99%)": row["var_1"],
                "CVaR (99%)": row["cvar_1"],
                "VaR (95%)": row["var_5"],
                "CVaR (95%)": row["cvar_5"],
            }
            for row in data
        ]
    )

    output = BytesIO()

    with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
        df.to_excel(writer, index=False, sheet_name="Risk Return Table")

    output.seek(0)

    temp_filename = "/tmp/risk_return_table.xlsx"
    with open(temp_filename, "wb") as f:
        f.write(output.read())

    return FileResponse(
        temp_filename,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=risk_return_table.xlsx"},
    )
