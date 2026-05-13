from sqlalchemy import true
from sqlalchemy.orm import Session

from src.database.models import Asset
from datetime import date
from typing import List, Type, Any
import pandas as pd
from io import BytesIO
from fastapi.responses import FileResponse

from src.schemas.responses import ValueEvolutionResponse, AssetResponse


def get_assets_response(db: Session, asset_ids: set, only_visible: bool = True):
    query = db.query(Asset.id, Asset.name, Asset.currency).filter(
        Asset.id.in_(asset_ids)
    )

    if only_visible:
        query = query.filter(Asset.visible)

    assets = [
        AssetResponse(id=asset.id, name=asset.name, currency=asset.currency)
        for asset in query.all()
    ]
    return assets


def create_value_evolution_response(row, decomposition_value, value):
    return ValueEvolutionResponse(
        asset_id=row.asset_id,
        decomposition_value=decomposition_value,
        value=value,
    )


def get_year_key(data_by_year: dict, reference_date: date, year_index: int) -> str:
    year_key = reference_date.replace(year=reference_date.year + (year_index - 1))
    year_key_str = year_key.strftime("%Y-%m-%d")

    if year_key_str not in data_by_year:
        data_by_year[year_key_str] = []

    return year_key_str


def fetch_decomposition_data(
    db: Session,
    model: Type,
    reference_date_id: int,
    fields: List[Any],
    only_visible: bool = True,
) -> List:
    query = db.query(model).filter(model.reference_date_id == reference_date_id)
    if only_visible:
        query = query.outerjoin(Asset, model.asset_id == Asset.id).filter(
            Asset.visible.is_(true())
        )
    result = query.with_entities(*fields).all()
    return result


def create_data_response(data_by_year: dict) -> list:
    return [
        {"name": year_key, "values": values}
        for year_key, values in sorted(data_by_year.items())
    ]


async def generate_xlsx_value_evolution(assets_response, data_response, file_name: str):
    asset_mapping = {
        getattr(asset, "id"): getattr(asset, "name") for asset in assets_response
    }

    asset_sheets = {}

    for data_entry in data_response:
        date = data_entry["name"]

        for value_entry in data_entry["values"]:
            asset_id = getattr(value_entry, "asset_id")
            decomposition_value = getattr(value_entry, "decomposition_value")
            value = getattr(value_entry, "value")

            if asset_id not in asset_sheets:
                asset_sheets[asset_id] = []

            asset_sheets[asset_id].append(
                {
                    "Date": date,
                    decomposition_value: value,
                }
            )

    output = BytesIO()
    with pd.ExcelWriter(output, engine="xlsxwriter") as writer:
        for asset_id, records in asset_sheets.items():
            df = pd.DataFrame(records)
            df = df.groupby("Date").first().reset_index()
            asset_name = asset_mapping.get(asset_id, f"Asset_{asset_id}")
            df.to_excel(writer, index=False, sheet_name=asset_name[:31])

    output.seek(0)

    temp_filename = f"/tmp/{file_name}.xlsx"
    with open(temp_filename, "wb") as f:
        f.write(output.read())

    return FileResponse(
        temp_filename,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename={file_name}.xlsx"},
    )
