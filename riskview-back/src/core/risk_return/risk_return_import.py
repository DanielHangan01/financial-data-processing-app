from typing import Dict, List, Tuple
from datetime import date
import pandas as pd
import numpy as np
import pyarrow as pa

from src.database.database import Session
from src.database.models import RiskReturnMetric
from src.enums import RiskReturnTimeInterval
from src.importers.import_utils import commit_reference_date_to_db, commit_assets_to_db
from src.routes.update_history import log_file_upload


async def import_risk_return_data_to_db(
    db: Session,
    table: pa.Table,
    reference_date: date,
    file_name: str,
    current_user: dict,
):
    asset_forecasts = await _compute_asset_forecasts(table)
    reference_date_id = await commit_reference_date_to_db(db, reference_date)
    asset_ids = await commit_assets_to_db(db, list(asset_forecasts.keys()))
    for asset_name, asset_forecast in asset_forecasts.items():
        yearly_metrics, monthly_metrics = await _compute_metrics(asset_forecast)
        asset_id = asset_ids[asset_name]
        await _commit_risk_return_metrics(
            db, asset_id, reference_date_id, yearly_metrics, monthly_metrics
        )
    await log_file_upload(db, file_name, current_user)
    db.commit()


async def _compute_metrics(
    asset_forecast: pd.DataFrame,
) -> Tuple[pd.DataFrame, pd.DataFrame]:
    yearly_returns = (
        asset_forecast.iloc[::12].pct_change().dropna().reset_index(drop=True)
    )
    yearly_returns.index = np.arange(
        1, yearly_returns.shape[0] + 1
    )  # integer index starting with 1
    monthly_returns = asset_forecast.pct_change().dropna()
    yearly_metrics = await _compute_metrics_for_time_steps(yearly_returns)
    monthly_metrics = await _compute_metrics_for_time_steps(monthly_returns)
    return yearly_metrics, monthly_metrics


async def _commit_risk_return_metrics(
    db: Session,
    asset_id: int,
    reference_date_id: int,
    yearly_returns: pd.DataFrame,
    monthly_returns: pd.DataFrame,
):
    risk_return_metrics = []
    risk_return_metrics.extend(
        await _get_risk_return_metrics_for_asset(
            asset_id, reference_date_id, yearly_returns, yearly=True
        )
    )
    risk_return_metrics.extend(
        await _get_risk_return_metrics_for_asset(
            asset_id, reference_date_id, monthly_returns, yearly=False
        )
    )
    db.bulk_save_objects(risk_return_metrics)


async def _compute_asset_forecasts(table: pa.Table) -> Dict[str, pd.DataFrame]:
    df = table.to_pandas()
    df.columns = [
        asset_name[:-14] for asset_name in df.columns
    ]  # remove ", Market Value" from column title to get asset name
    assets = {}
    for c in df.columns:
        assets[c] = await _reshape_scenarios(
            df[c].to_numpy().flatten(),
            n_scenarios=int(table.schema.metadata[b"n_scenarios"].decode("utf-8")),
            n_timesteps=int(table.schema.metadata[b"n_timesteps"].decode("utf-8")),
        )
    return assets


async def _reshape_scenarios(
    flattened_scenarios: np.ndarray, n_scenarios: int, n_timesteps
) -> pd.DataFrame:
    return pd.DataFrame(flattened_scenarios.reshape((n_timesteps, n_scenarios)))


async def _compute_metrics_for_time_steps(return_vectors: pd.DataFrame) -> pd.DataFrame:
    mean_returns = return_vectors.mean(axis="columns")
    mean_volatilities = return_vectors.std(axis="columns")
    var_1 = return_vectors.apply(lambda row: row.quantile(0.01), axis="columns")
    cvar_1 = return_vectors.apply(
        lambda row: row[row <= var_1.loc[row.name]].mean(), axis="columns"
    )
    var_5 = return_vectors.apply(lambda row: row.quantile(0.05), axis="columns")
    cvar_5 = return_vectors.apply(
        lambda row: row[row <= var_5.loc[row.name]].mean(), axis="columns"
    )
    values = pd.concat(
        [
            mean_returns,
            mean_volatilities,
            var_1,
            cvar_1,
            var_5,
            cvar_5,
        ],
        axis="columns",
    )
    values.columns = [
        "mean_return",
        "mean_volatility",
        "var_1",
        "cvar_1",
        "var_5",
        "cvar_5",
    ]
    return values


async def _get_risk_return_metrics_for_asset(
    asset_id: int,
    reference_date_id: int,
    values: pd.DataFrame,
    yearly: bool = True,
) -> List[RiskReturnMetric]:
    time_interval = (
        RiskReturnTimeInterval.YEARLY if yearly else RiskReturnTimeInterval.MONTHLY
    )
    risk_return_metrics = []
    for time_step, row in values.iterrows():
        row = (
            row.to_dict()
        )  # convert np.float64 to float since SQLAlchemy doesn't support np.float64
        risk_return_metric = RiskReturnMetric(
            asset_id=asset_id,
            reference_date_id=reference_date_id,
            time_step=time_step,
            time_interval=time_interval,
            mean_return=row["mean_return"],
            mean_volatility=row["mean_volatility"],
            var_1=row["var_1"],
            cvar_1=row["cvar_1"],
            var_5=row["var_5"],
            cvar_5=row["cvar_5"],
        )
        risk_return_metrics.append(risk_return_metric)
    return risk_return_metrics
