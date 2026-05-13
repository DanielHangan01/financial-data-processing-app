from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import random
import pandas as pd
from io import BytesIO

from src.database.database import get_db
from src.database.models import Asset, ReferenceDate, DataCMM
from src.enums import REGION_ASSET_NAME_MAP
from calculations_package.calculations import RegionData, generate_region_projection
from src.schemas.requests import (
    EquityParams,
    EquityTableRequest,
    FixedIncomeParams,
    FixedIncomeValue,
    FixedIncomeTableRequest,
)
from src.schemas.responses import (
    RegionReturnRow,
    EquityTableResponse,
    FixedIncomeTableRow,
    FixedIncomeTableResponse,
)

router = APIRouter()


def generate_excel_file_response(data: list, columns: list, filename: str):
    df = pd.DataFrame(data, columns=columns)

    output = BytesIO()

    with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
        df.to_excel(writer, index=False, sheet_name="Data")

    output.seek(0)

    temp_filename = f"/tmp/{filename}"

    with open(temp_filename, "wb") as f:
        f.write(output.read())

    return FileResponse(
        temp_filename,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@router.get("/api/equity-parameters")
async def get_equity_parameters(
    reference_date: date,
    region: str,
    db: Session = Depends(get_db),
):
    asset_name = REGION_ASSET_NAME_MAP.get(region)
    if not asset_name:
        raise HTTPException(status_code=400, detail=f"Invalid region: {region}")

    asset = db.query(Asset).filter(Asset.name == asset_name).first()
    if not asset:
        raise HTTPException(
            status_code=404, detail=f"Asset not found for region: {region}"
        )

    ref_date = (
        db.query(ReferenceDate).filter(ReferenceDate.date == reference_date).first()
    )
    if not ref_date:
        raise HTTPException(
            status_code=404, detail=f"Reference date not found: {reference_date}"
        )

    data = (
        db.query(DataCMM)
        .filter(DataCMM.asset_id == asset.id, DataCMM.reference_date_id == ref_date.id)
        .first()
    )

    if not data:
        raise HTTPException(
            status_code=404,
            detail=f"No data found for region {region} at date {reference_date}",
        )

    equity_params = EquityParams(
        dividend_yield=data.dvd_yld_year1,
        bond_yield=data.bb_yld_year1,
        dilution=data.dilution,
        real_gdp=data.real_gdp,
        inflation_year1_10=data.inflation_year1_10,
        inflation_year10_plus=data.inflation_year10_plus,
        starting_cape=data.starting_cape,
        target_cape=data.target_cape,
        repricing_period=data.repricing_period,
    )

    return equity_params


# mock this endpoint for future api integration
@router.get("/api/fixed-income-parameters")
async def get_fixed_income_parameters(
    reference_date: date,
    region: str,
    db: Session = Depends(get_db),
):
    quarterly_values = [
        FixedIncomeValue(year=int(i), value=round(random.uniform(1.0, 5.0), 4))
        for i in range(1, 11)
    ]
    yearly_values = [
        FixedIncomeValue(year=int(i), value=round(random.uniform(1.0, 5.0), 4))
        for i in range(1, 11)
    ]

    fixed_income_params = FixedIncomeParams(
        quarterly=quarterly_values,
        yearly=yearly_values,
    )

    return fixed_income_params


@router.post("/api/calculate-equity-table")
async def calculate_returns_table(
    request: EquityTableRequest,
    return_type: str = Query("json", enum=["json", "xlsx"]),
):
    try:
        rows = []
        for region_params in request.regions:
            data = RegionData(
                Region=region_params.region,
                DVD_YLD_Year1=region_params.dividend_yield,
                BB_YLD_Year1=region_params.bond_yield,
                Dilution=region_params.dilution,
                Real_GDP=region_params.real_gdp,
                Inflation_Year1_10=region_params.inflation_year1_10,
                Inflation_Year10plus=region_params.inflation_year10_plus,
                Starting_CAPE=region_params.starting_cape,
                Target_CAPE=region_params.target_cape,
                Repricing_Period=region_params.repricing_period,
            )

            try:
                projections = generate_region_projection(data)
            except ZeroDivisionError:
                raise HTTPException(
                    status_code=400,
                    detail=f"Division by zero error in calculations for region {region_params.region}. Please check your input parameters.",
                )

            numeric_columns = ["Income", "Growth", "Valuation", "Total Return"]
            avg_10y = projections[projections["Year"] <= 10][numeric_columns].mean()
            avg_80y = projections[projections["Year"] <= 80]["Total Return"].mean()

            row = RegionReturnRow(
                region=region_params.region,
                income_yield=avg_10y["Income"],
                growth=avg_10y["Growth"],
                valuation=avg_10y["Valuation"],
                avg_local_expected_return_10y=avg_10y["Total Return"],
                avg_local_expected_return_80y=avg_80y,
            )
            rows.append(row)

        if return_type == "xlsx":
            return generate_excel_file_response(
                [vars(row) for row in rows],
                list(vars(rows[0]).keys()),
                "equity_table.xlsx",
            )

        return EquityTableResponse(rows=rows)

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(
            status_code=500, detail="Internal server error during calculation"
        )


@router.post("/api/calculate-fixed-income-table")
async def calculate_fixed_income_table(
    request: FixedIncomeTableRequest,
    return_type: str = Query("json", enum=["json", "xlsx"]),
):
    """
    this endpoint is mocked and will be replaced by the following logic in the future:
    bondPricer: BondPricer <- BondPricer.from_yearly_3m_10y_targets
    bondPricer->add_volatilities_from_pickle
    bondPricer->price_cmm_bond
    return
    """

    mock_rows = [
        FixedIncomeTableRow(
            asset="Emerging Market Gov Bond",
            currency="EUR",
            mean=0.026,
            carry=0.026,
            rolldown=0.022,
            curve_change=0.004,
            fx=0.026,
            expected_loss=0.032,
        ),
        FixedIncomeTableRow(
            asset="Emerging Market Gov Bond",
            currency="EUR",
            mean=0.027,
            carry=0.027,
            rolldown=0.027,
            curve_change=0.013,
            fx=0.027,
            expected_loss=0.023,
        ),
        FixedIncomeTableRow(
            asset="Emerging Market Gov Bond",
            currency="USD",
            mean=0.031,
            carry=0.031,
            rolldown=0.031,
            curve_change=0.035,
            fx=0.031,
            expected_loss=0.012,
        ),
        FixedIncomeTableRow(
            asset="Emerging Market Gov Bond",
            currency="EUR",
            mean=0.016,
            carry=0.016,
            rolldown=0.016,
            curve_change=0.011,
            fx=0.016,
            expected_loss=0.009,
        ),
        FixedIncomeTableRow(
            asset="Emerging Market Gov Bond",
            currency="EUR",
            mean=0.016,
            carry=0.016,
            rolldown=0.029,
            curve_change=0.005,
            fx=0.016,
            expected_loss=0.034,
        ),
        FixedIncomeTableRow(
            asset="Emerging Market Gov Bond",
            currency="USD",
            mean=0.017,
            carry=0.017,
            rolldown=0.038,
            curve_change=0.023,
            fx=0.017,
            expected_loss=0.046,
        ),
        FixedIncomeTableRow(
            asset="Emerging Market Gov Bond",
            currency="EUR",
            mean=0.012,
            carry=0.012,
            rolldown=0.002,
            curve_change=0.042,
            fx=0.012,
            expected_loss=0.035,
        ),
    ]

    if return_type == "xlsx":
        return generate_excel_file_response(
            [vars(row) for row in mock_rows],
            list(vars(mock_rows[0]).keys()),
            "fixed_income_table.xlsx",
        )

    return FixedIncomeTableResponse(rows=mock_rows)
