from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi_cache.decorator import cache
from sqlalchemy.orm import Session

from src.auth import require_roles, get_current_user
from src.enums import UserRole
from src.database.models import FixedIncomeReturnDecomposition
from src.database.database import get_db
from src.importers.import_utils import verify_reference_date_existence
from src.routes.utils.value_evolution_utils import (
    get_assets_response,
    create_value_evolution_response,
    create_data_response,
    fetch_decomposition_data,
    get_year_key,
    generate_xlsx_value_evolution,
)

router = APIRouter()


@router.get(
    "/api/fixed-income-value-evolution",
    status_code=200,
)
@cache(expire=60, namespace="fixed-income-value-evolution")
async def get_fixed_income_value_evolution(
    reference_date: date,
    return_type: str = Query(
        "json", enum=["json", "xlsx"]
    ),  # Query parameter for return type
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

    fields = [
        FixedIncomeReturnDecomposition.year_index,
        FixedIncomeReturnDecomposition.asset_id,
        FixedIncomeReturnDecomposition.carry,
        FixedIncomeReturnDecomposition.rolldown,
        FixedIncomeReturnDecomposition.curve_change,
        FixedIncomeReturnDecomposition.fx_return,
        FixedIncomeReturnDecomposition.expected_loss,
    ]

    decomposition_data = fetch_decomposition_data(
        db=db,
        model=FixedIncomeReturnDecomposition,
        reference_date_id=reference_date_record.id,
        fields=fields,
        only_visible=visible_only,
    )

    if not decomposition_data:
        raise HTTPException(
            status_code=404,
            detail=f"No decomposition data found for reference date '{reference_date}'.",
        )

    asset_ids = {row.asset_id for row in decomposition_data}
    assets_response = get_assets_response(db, asset_ids, only_visible=visible_only)

    data_by_year = {}
    for row in decomposition_data:
        year_key_str = get_year_key(data_by_year, reference_date, row.year_index)

        data_by_year[year_key_str].extend(
            [
                create_value_evolution_response(row, "carry", row.carry),
                create_value_evolution_response(row, "rolldown", row.rolldown),
                create_value_evolution_response(row, "curve-change", row.curve_change),
                create_value_evolution_response(row, "fx-return", row.fx_return),
                create_value_evolution_response(
                    row, "expected-loss", row.expected_loss
                ),
                create_value_evolution_response(
                    row,
                    "total-return",
                    row.carry
                    + row.rolldown
                    + row.curve_change
                    + row.fx_return
                    + row.expected_loss,
                ),
            ]
        )

    data_response = create_data_response(data_by_year)

    if return_type == "xlsx":
        response_xlsx = await generate_xlsx_value_evolution(
            assets_response, data_response, "fixed_income_value_evolution"
        )
        return response_xlsx

    return {"assets": assets_response, "data": data_response}
