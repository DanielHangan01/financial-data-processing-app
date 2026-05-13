from typing import List, Union
from fastapi import HTTPException
from src.database.database import Session
from src.database.models import CustomAssetUniverse, AssetsInUniverse
from src.routes.update_history import log_asset_universe_update
from src.schemas.responses import AssetResponse


async def check_for_asset_existence(
    asset_ids: List[int], existant_assets: List[AssetResponse]
) -> List[int]:
    if len(asset_ids) == 0:
        raise HTTPException(
            status_code=400,
            detail="Custom Asset Universe with empty asset_ids. Operation not possible",
        )
    existant_asset_ids = [asset.id for asset in existant_assets]
    non_existant_assets_ids = list(set(asset_ids) - set(existant_asset_ids))
    if len(non_existant_assets_ids) == len(asset_ids):
        raise HTTPException(
            status_code=400,
            detail="Custom Asset Universe with all non-existant asset_ids. Operation not possible",
        )
    return non_existant_assets_ids


async def insert_custom_asset_universe(
    asset_ids: List[int],
    name: str,
    existant_assets: List[AssetResponse],
    current_user: dict,
):
    non_existant_assets_ids = await check_for_asset_existence(
        asset_ids, existant_assets
    )
    existant_assets_ids = list(set(asset_ids) - set(non_existant_assets_ids))
    with Session() as session:
        custom_asset_universe_id = await add_custom_asset_universe_in_db(session, name)
        await add_assets_in_universe_in_db(
            session, existant_assets_ids, custom_asset_universe_id
        )
        await log_asset_universe_update(session, name, current_user)
        session.commit()
    return custom_asset_universe_id


async def add_custom_asset_universe_in_db(session: Session, name: str) -> int:
    custom_asset_universe_in_db = (
        session.query(CustomAssetUniverse)
        .filter(CustomAssetUniverse.name == name)
        .first()
    )
    if custom_asset_universe_in_db:
        raise HTTPException(
            status_code=400,
            detail="Custom Asset Universe with this name already exist!",
        )
    else:
        custom_asset_universe = CustomAssetUniverse(name=name)
        session.add(custom_asset_universe)
        session.commit()
        return custom_asset_universe.id


async def add_assets_in_universe_in_db(
    session: Session, existant_assets_ids: List[int], custom_asset_universe_id: int
) -> List[AssetsInUniverse]:
    assets_in_universe_objs = []
    for asset_id in existant_assets_ids:
        asset_in_universe = AssetsInUniverse(
            universe_id=custom_asset_universe_id, asset_id=asset_id
        )
        assets_in_universe_objs.append(asset_in_universe)
    session.add_all(assets_in_universe_objs)
    return assets_in_universe_objs


async def check_for_custom_asset_universe_existence(
    session: Session, asset_universe_id: int
) -> Union[CustomAssetUniverse, None]:
    custom_asset_universes = (
        session.query(CustomAssetUniverse)
        .filter(CustomAssetUniverse.id == asset_universe_id)
        .first()
    )
    return custom_asset_universes


async def modify_custom_asset_universe(
    asset_ids: List[int],
    name: str,
    existant_assets: List[AssetResponse],
    asset_universe_id: int,
    current_user: dict,
):
    non_existant_assets_ids = await check_for_asset_existence(
        asset_ids, existant_assets
    )
    existant_assets_ids = list(set(asset_ids) - set(non_existant_assets_ids))
    with Session() as session:
        custom_asset_universe = await check_for_custom_asset_universe_existence(
            session, asset_universe_id
        )
        custom_asset_universe.name = name
        await delete_assets_in_universe_in_db(session, custom_asset_universe.id)
        await add_assets_in_universe_in_db(
            session, existant_assets_ids, custom_asset_universe.id
        )
        await log_asset_universe_update(session, name, current_user)
        session.commit()
        session.refresh(custom_asset_universe)
    return custom_asset_universe.id


async def delete_assets_in_universe_in_db(session: Session, asset_universe_id: int):
    num_of_deleted_row = (
        session.query(AssetsInUniverse)
        .filter(AssetsInUniverse.universe_id == asset_universe_id)
        .delete()
    )
    return num_of_deleted_row


async def delete_custom_asset_universe(
    session: Session,
    custom_asset_universe_id: int,
    current_user: dict,
):
    custom_asset_universe = await check_for_custom_asset_universe_existence(
        session, custom_asset_universe_id
    )
    if custom_asset_universe:
        await delete_assets_in_universe_in_db(session, custom_asset_universe_id)
        session.commit()
        await delete_custom_asset_universe_in_db(
            session, custom_asset_universe_id, current_user
        )
    else:
        raise HTTPException(
            status_code=404,
            detail=f"Custom Asset Universe with id {custom_asset_universe_id} does not exist!",
        )


async def delete_custom_asset_universe_in_db(
    session: Session, custom_asset_universe_id: int, current_user: dict
):
    custom_asset_universe = await check_for_custom_asset_universe_existence(
        session, custom_asset_universe_id
    )
    if custom_asset_universe:
        session.delete(custom_asset_universe)
        await log_asset_universe_update(
            session, custom_asset_universe.name, current_user
        )
        session.commit()
    else:
        raise HTTPException(
            status_code=404,
            detail=f"Custom Asset Universe with id {custom_asset_universe_id} does not exist!",
        )
