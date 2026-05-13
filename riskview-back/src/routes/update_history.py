from datetime import date
from typing import Optional, List
from fastapi import APIRouter, Depends
from sqlalchemy import func

from src.auth import require_roles
from src.enums import UpdateType, UserRole
from src.database.database import Session, get_db
from src.database.models import UpdateHistory
from fastapi_cache.decorator import cache

from src.schemas.responses import UpdateHistoryResponse

router = APIRouter()


@router.get("/api/update-history", response_model=List[UpdateHistoryResponse])
@cache(expire=60, namespace="update-history")
async def get_update_history(
    db: Session = Depends(get_db), _: dict = Depends(require_roles(UserRole.MAINTAINER))
):
    update_history = (
        db.query(
            UpdateHistory.type,
            UpdateHistory.reference,
            UpdateHistory.user,
            func.date(UpdateHistory.created_at).label("date"),
        )
        .order_by(UpdateHistory.created_at.desc())
        .all()
    )
    update_history_response = [
        UpdateHistoryResponse(
            type=record.type,
            reference=record.reference,
            user=record.user,
            date=record.date,
        )
        for record in update_history
    ]
    return update_history_response


async def log_explanatory_text_update(
    db: Session, reference_date: date, current_user: dict
):
    reference = date.strftime(reference_date, "%Y-%m-%d")
    await _log_data_update(
        db,
        UpdateType.EXPLANATORY_TEXT_UPDATE,
        current_user=current_user,
        reference=reference,
    )


async def log_file_upload(db: Session, file_name: str, current_user: dict):
    await _log_data_update(
        db, UpdateType.FILE_UPLOAD, current_user=current_user, reference=file_name
    )


# async def log_asset_visibility_change(database: Session):
#     await _log_data_update(database, UpdateType.ASSET_VISIBILITY_CHANGE)


async def log_asset_universe_update(
    db: Session, asset_universe_name: str, current_user: dict
):
    await _log_data_update(
        db,
        UpdateType.ASSET_UNIVERSE_UPDATE,
        current_user=current_user,
        reference=asset_universe_name,
    )


async def log_benchmark_update(db: Session, file_name: str, current_user: dict):
    await _log_data_update(
        db, UpdateType.BENCHMARKS_UPDATE, current_user=current_user, reference=file_name
    )


async def _log_data_update(
    db: Session,
    update_type: UpdateType,
    current_user: dict,
    reference: Optional[str] = None,
):
    log = UpdateHistory(
        type=update_type, reference=reference, user=current_user.get("username")
    )
    db.add(log)
    db.commit()
