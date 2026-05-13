from fastapi import APIRouter, HTTPException
from typing import List, Optional
from fastapi import Path

from src.schemas.responses import AssetResponseForAssetUniverse
from src.auth import require_roles, get_current_user
from src.enums import UserRole
from sqlalchemy.orm import Session
from fastapi import Depends
from src.database.database import get_db
from src.database.models import Asset, AssetsInUniverse
from fastapi_cache.decorator import cache

router = APIRouter()


@router.get(
    "/api/custom-asset-universe/{asset_universe_id}",
    response_model=List[AssetResponseForAssetUniverse],
    status_code=200,
)
@cache(expire=60, namespace="custom-asset-universe")
async def get_assests_of_custom_asset_universe(
    asset_universe_id: int = Path(...),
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

    query = (
        db.query(Asset.name.label("asset_name"), Asset.id.label("asset_id"))
        .join(AssetsInUniverse, AssetsInUniverse.asset_id == Asset.id)
        .filter(
            AssetsInUniverse.universe_id == asset_universe_id,
        )
    )

    if visible_only:
        query = query.filter(Asset.visible)

    assets = query.all()

    if not assets:
        raise HTTPException(
            status_code=404,
            detail=f"No custom asset universe data found for this id '{asset_universe_id}'.",
        )
    return [
        AssetResponseForAssetUniverse(
            asset_name=asset.asset_name, asset_id=asset.asset_id
        )
        for asset in assets
    ]
