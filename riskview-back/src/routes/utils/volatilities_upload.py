from datetime import date
from fastapi import APIRouter, UploadFile, HTTPException, Depends
from fastapi_cache import FastAPICache
from sqlalchemy.orm import Session
from src.routes.update_history import log_file_upload
from src.database.database import get_db
from src.database.models import Volatilities
from src.importers.import_utils import commit_reference_date_to_db
from src.enums import Currency

router = APIRouter()


@router.post("/api/upload/volatility")
async def upload_volatility(
    file: UploadFile,
    reference_date: date,
    currency: Currency,
    db: Session = Depends(get_db),
):
    reference_date_id = await commit_reference_date_to_db(db, reference_date)

    if not file.content_type.startswith("application/octet-stream"):
        raise HTTPException(status_code=400, detail="File must be a binary pickle file")

    try:
        file_content = await file.read()
    except Exception:
        raise HTTPException(status_code=400, detail="Error reading file")

    existing_entry = (
        db.query(Volatilities)
        .filter_by(
            reference_date_id=reference_date_id,
            currency=currency,
            volatilities=file_content,
        )
        .first()
    )
    if existing_entry:
        raise HTTPException(
            status_code=409,
            detail="A volatilities file for this reference date and currency has already been uploaded",
        )

    new_volatility = Volatilities(
        reference_date_id=reference_date_id,
        currency=currency,
        volatilities=file_content,
    )
    db.add(new_volatility)
    db.commit()
    await log_file_upload(db, file.filename)
    await FastAPICache.clear()
    return {"message": "Volatility file successfully stored"}
