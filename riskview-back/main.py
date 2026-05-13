import os
from datetime import date
from typing import List, Optional
from fastapi import FastAPI, Depends, UploadFile, HTTPException, Query, Path
from sqlalchemy.exc import IntegrityError, OperationalError
from fastapi_cache import FastAPICache
from fastapi_cache.backends.redis import RedisBackend
from fastapi_cache.decorator import cache
from contextlib import asynccontextmanager
from redis.asyncio import Redis
from sqlalchemy.orm import Session, load_only
from src.database.database import get_db
from src.enums import RiskReturnTimeInterval, UserRole
from src.importers.benchmarks_import import import_benchmarks_data_to_db
from src.routes.equity.non_core_equity_return_decomposition_data import (
    get_non_core_return_decomposition_data,
)

from src.core.risk_return.risk_return_import import import_risk_return_data_to_db
from src.importers.equity_return_import import import_equity_return_data_to_db
from src.database.models import (
    Asset,
    CustomAssetUniverse,
    AssetsInUniverse,
)
from src.schemas.requests import CustomAssetUniversePutRequest, AssetVisibilityUpdate
from src.schemas.responses import (
    AssetResponse,
    CustomAssetUniverseResponse,
    AssetVisibility,
)
from src.utils.param_validation import (
    validate_parquet_file,
    validate_validation_report_file,
    validate_excel_file,
)
from src.importers.return_decomposition_import import (
    import_validation_report_file,
)
from src.core.risk_return.risk_return_table import (
    validate_time_horizon,
    get_risk_return_data,
)
from src.routes.custom_assets.custom_asset_universe import (
    check_for_asset_existence,
    insert_custom_asset_universe,
    check_for_custom_asset_universe_existence,
    modify_custom_asset_universe,
    delete_custom_asset_universe,
)
from src.auth import router as auth_router, require_roles, get_current_user
from fastapi.middleware.cors import CORSMiddleware
from src.routes.reference.reference_dates import router as reference_dates_router

from src.routes.equity.core_equity_return_decomposition_data import (
    router as core_equity_return_decomposition_router,
)

from src.routes.fixed_income.fixed_income_return_decomposition_data import (
    router as fixed_income_return_decomposition_router,
)

from src.routes.custom_assets.custom_asset_universe_data import (
    router as get_custom_asset_universe_router,
)
from src.routes.update_history import router as update_history_router

from src.routes.equity.core_equity_value_evolution import (
    router as core_equity_value_evolution_router,
)
from src.routes.equity.non_core_equity_value_evolution import (
    router as non_core_equity_value_evolution_router,
)
from src.routes.fixed_income.fixed_income_value_evolution import (
    router as fixed_income_value_evolution_router,
)
from src.routes.utils.scenario_explorer import router as scenario_explorer_router
from src.routes.utils.volatilities_upload import router as volatilities_upload_router


@asynccontextmanager
async def lifespan(_: FastAPI):
    redis_host = os.getenv("REDIS_HOST", "localhost")
    redis_password = os.getenv("REDIS_PASSWORD", None)

    certfile = "redis/ssl/redis.crt"
    keyfile = "redis/ssl/redis.key"
    cafile = "redis/ssl/ca.crt"

    redis = Redis(
        host=redis_host,
        port=6380,
        password=redis_password,
        decode_responses=True,
        ssl=True,
        ssl_certfile=certfile,
        ssl_keyfile=keyfile,
        ssl_ca_certs=cafile,
        ssl_cert_reqs="required",
    )
    FastAPICache.init(RedisBackend(redis), prefix="fastapi-cache")
    try:
        yield
    finally:
        await redis.close()


app = FastAPI(lifespan=lifespan, root_path=os.getenv("ROOT_PATH"))
app.add_middleware(
    CORSMiddleware,
    allow_origins=[f"{os.getenv('FRONTEND_HOST')}"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/auth")
app.include_router(reference_dates_router)
app.include_router(core_equity_return_decomposition_router)
app.include_router(fixed_income_return_decomposition_router)
app.include_router(get_custom_asset_universe_router)
app.include_router(update_history_router)
app.include_router(scenario_explorer_router)
app.include_router(core_equity_value_evolution_router)
app.include_router(non_core_equity_value_evolution_router)
app.include_router(fixed_income_value_evolution_router)
app.include_router(volatilities_upload_router)


@app.get("/")
async def root():
    return {"message": "Hello World"}


@app.get("/assets", response_model=List[AssetResponse])
@cache(expire=60, namespace="assets")  # Cache this endpoint for 60 seconds
async def get_assets(
    session: Session = Depends(get_db),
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

    fields_to_load = [
        getattr(Asset, field) for field in AssetResponse.model_fields.keys()
    ]
    query = session.query(Asset).options(load_only(*fields_to_load))

    if visible_only:
        query = query.filter(Asset.visible)

    assets = query.all()
    return assets


@app.get("/api/custom-asset-universe", response_model=List[CustomAssetUniverseResponse])
@cache(expire=60, namespace="custom-asset-universe")
async def get_custom_asset_universes(
    session: Session = Depends(get_db),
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

    query = session.query(CustomAssetUniverse).join(AssetsInUniverse).join(Asset)

    if visible_only:
        query = query.filter(Asset.visible)

    custom_asset_universes = query.all()
    return custom_asset_universes


@app.post("/api/upload/risk-return", status_code=201)
async def process_parquet_file(
    file: UploadFile,
    reference_date: date,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    table = await validate_parquet_file(file)
    try:
        await import_risk_return_data_to_db(
            db, table, reference_date, file.filename, current_user
        )
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="risk/return data for this reference date has already been uploaded",
        )
    await FastAPICache.clear()
    return {"message": "parquet file successfully stored"}


@app.get("/test-db")
async def test_db(session: Session = Depends(get_db)):
    try:
        session.execute("SELECT 1")
        new_asset = Asset(name="Test Asset", currency="USD", asset_class="equities")
        session.add(new_asset)
        session.commit()
        return {"status": "database connection successful"}
    except OperationalError as e:
        raise HTTPException(status_code=500, detail="database connection failed") from e


@app.post("/api/upload/benchmarks", status_code=201)
async def process_validation_report_file_benchmarks(
    file: UploadFile,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    excel_file = await validate_validation_report_file(file)
    await import_benchmarks_data_to_db(db, excel_file, file.filename, current_user)
    await FastAPICache.clear()
    return {"message": "benchmarks data successfully stored"}


@app.post("/api/upload/return-decomposition", status_code=201)
async def process_validation_report_file(
    file: UploadFile,
    reference_date: date,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    excel_file = await validate_validation_report_file(file)
    await import_validation_report_file(
        db, excel_file, reference_date, file.filename, current_user
    )
    await FastAPICache.clear()
    return {"message": "validation report file successfully stored"}


@app.get("/api/risk-return")
@cache(expire=60, namespace="risk-return")
async def get_risk_return_table_data(
    reference_date: date,
    time_interval: RiskReturnTimeInterval = Query("yearly"),
    time_horizon: Optional[int] = Query(None),
    return_type: str = Query("json", enum=["json", "xlsx"]),
    db: Session = Depends(get_db),
    current_user: Optional[dict] = Depends(get_current_user),
):
    """
    Fetch risk/return table data for the given reference date, time interval, and time horizon.
    Returns data for all assets (both visible and invisible).
    """
    if time_interval is not RiskReturnTimeInterval.YEARLY:
        require_roles(UserRole.POWER_USER, UserRole.MAINTAINER)(current_user)

    try:
        require_roles(UserRole.POWER_USER, UserRole.MAINTAINER)(current_user)
        visible_only = False
    except HTTPException as e:
        if e.status_code == 403:
            visible_only = True
        else:
            raise

    time_horizon = validate_time_horizon(time_horizon, time_interval)
    risk_return_data = get_risk_return_data(
        db=db,
        reference_date=reference_date,
        time_interval=time_interval,
        return_type=return_type,
        time_horizon=time_horizon,
        visible_only=visible_only,
    )
    if not risk_return_data:
        raise HTTPException(
            status_code=404,
            detail="no data found for the given reference_date and time_horizon",
        )
    return risk_return_data


@app.post("/api/upload/equity-return", status_code=201)
async def process_excel_file(
    file: UploadFile,
    reference_date: date,
    db: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    excel_data = await validate_excel_file(file)
    try:
        await import_equity_return_data_to_db(
            db, excel_data, reference_date, file.filename, current_user
        )
    except IntegrityError:
        raise HTTPException(
            status_code=409,
            detail="equity return calculations for this reference date has already been uploaded",
        )
    await FastAPICache.clear()
    return {"message": "excel file successfully stored"}


@app.get(
    "/api/non-core-equity-return",
    status_code=200,
)
@cache(expire=60, namespace="non-core-equity-return")
async def get_non_core_equity_return(
    reference_date: date,
    return_type: str = Query("json", enum=["json", "xlsx"]),
    time_horizon: int = Query(10, ge=1, le=10),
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

    non_core_equity_return = await get_non_core_return_decomposition_data(
        reference_date=reference_date,
        return_type=return_type,
        time_horizon=time_horizon,
        db=db,
        only_visible=visible_only,
    )
    return non_core_equity_return


@app.get("/api/assets/visibility", response_model=List[AssetVisibility])
async def get_asset_visibility(session: Session = Depends(get_db)):
    assets = session.query(Asset).all()
    return assets


@app.post("/api/assets/visibility", status_code=200)
async def set_asset_visibility(
    updates: List[AssetVisibilityUpdate],
    session: Session = Depends(get_db),
    _: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    asset_ids = [update.asset_id for update in updates]
    assets = session.query(Asset).filter(Asset.id.in_(asset_ids)).all()
    asset_dict = {asset.id: asset for asset in assets}
    for update in updates:
        asset = asset_dict.get(update.asset_id)
        if asset is None:
            raise HTTPException(
                status_code=404, detail=f"Asset {update.asset_id} not found"
            )
        asset.visible = update.visible
    session.commit()
    await FastAPICache.clear()
    return {"message": "Asset visibility updated successfully"}


@app.post("/api/custom-asset-universe", status_code=201)
async def create_asset_universe(
    asset_universe: CustomAssetUniversePutRequest,
    session: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    assets = asset_universe.assets
    name = asset_universe.name
    existant_assets = await get_assets(session, current_user)
    non_existant_assets = await check_for_asset_existence(assets, existant_assets)
    await insert_custom_asset_universe(assets, name, existant_assets, current_user)
    await FastAPICache.clear()
    if non_existant_assets:
        return {
            "message": f"successful creation of asset universe, but the assests with id(s) {non_existant_assets} does not exist"
        }
    else:
        return {"message": "successful creation of asset universe"}


@app.put("/api/custom-asset-universe/{asset_universe_id}", status_code=200)
async def modify_asset_universe(
    asset_universe: CustomAssetUniversePutRequest,
    asset_universe_id: int = Path(...),
    session: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    assets = asset_universe.assets
    name = asset_universe.name
    custom_asset_universes = await check_for_custom_asset_universe_existence(
        session, asset_universe_id
    )
    if custom_asset_universes:
        existing_assets = await get_assets(session, current_user)
        non_existing_assets = await check_for_asset_existence(assets, existing_assets)
        await modify_custom_asset_universe(
            assets, name, existing_assets, custom_asset_universes.id, current_user
        )
        await FastAPICache.clear()
        if non_existing_assets:
            return {
                "message": f"successful creation of asset universe, but the assets with id(s) {non_existing_assets} does not exist"
            }
        else:
            return {"message": "successful creation of asset universe"}
    else:
        raise HTTPException(
            status_code=404,
            detail="Custom Asset Universe with this id does not exist!",
        )


@app.delete("/api/custom-asset-universe/{asset_universe_id}", status_code=200)
async def delete_asset_universe(
    asset_universe_id: int = Path(...),
    session: Session = Depends(get_db),
    current_user: dict = Depends(require_roles(UserRole.MAINTAINER)),
):
    await delete_custom_asset_universe(session, asset_universe_id, current_user)
    await FastAPICache.clear()
    return {"message": "successful deletion of asset universe"}
