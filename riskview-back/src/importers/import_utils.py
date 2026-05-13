import pandas as pd
from typing import List, Dict, Set
from datetime import date

from src.database.database import Session
from src.database.models import Asset, ReferenceDate
from src.enums import ASSET_CLASS_MAP, Currency

from fastapi import HTTPException


async def commit_reference_date_to_db(session: Session, reference_date: date) -> int:
    reference_date_id = (
        session.query(ReferenceDate.id)
        .filter(ReferenceDate.date == reference_date)
        .scalar()
    )
    if reference_date_id is None:
        new_reference_date = ReferenceDate(date=reference_date)
        session.add(new_reference_date)
        session.commit()
        reference_date_id = new_reference_date.id
    return reference_date_id


async def commit_assets_to_db(
    session: Session, asset_names: List[str]
) -> Dict[str, int]:
    assets = session.query(Asset).filter(Asset.name.in_(asset_names)).all()
    existing_asset_names = [asset.name for asset in assets]
    missing_asset_names = set(asset_names) - set(existing_asset_names)

    missing_assets = await _add_missing_assets_to_db(session, missing_asset_names)
    assets.extend(missing_assets)

    await _add_currency(assets)
    await _add_asset_class(assets)

    session.commit()
    asset_ids: Dict[str, int] = {asset.name: asset.id for asset in assets}
    return asset_ids


async def _add_missing_assets_to_db(
    session: Session, missing_asset_names: Set[str]
) -> List[Asset]:
    assets = []
    for asset_name in missing_asset_names:
        asset = Asset(name=asset_name)
        assets.append(asset)
    await _add_asset_class(assets)
    session.add_all(assets)
    return assets


async def _add_currency(assets: List[Asset]):
    for asset in assets:
        for currency in Currency:
            if currency.value in asset.name.split(" "):
                asset.currency = currency.value


async def _add_asset_class(assets: List[Asset]):
    for asset in assets:
        for asset_name, asset_class in ASSET_CLASS_MAP.items():
            if asset.name.startswith(asset_name):
                asset.asset_class = asset_class


async def extract_assets_as_list(df: pd.DataFrame) -> list[str]:
    assets_list = df["Asset"].astype(str).tolist()
    return assets_list


async def verify_reference_date_existence(
    session: Session, reference_date: date
) -> ReferenceDate:
    reference_date_obj = (
        session.query(ReferenceDate)
        .filter(ReferenceDate.date == reference_date)
        .first()
    )
    if not reference_date_obj:
        raise HTTPException(
            status_code=404,
            detail=f"Reference date '{reference_date}' not found in the database.",
        )
    return reference_date_obj
