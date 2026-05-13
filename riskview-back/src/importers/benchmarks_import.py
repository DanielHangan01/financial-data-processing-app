from typing import List, Dict, Set, Tuple
from pandas.io.excel._base import ExcelFile
import pandas as pd


from sqlalchemy import tuple_

from src.database.database import Session
from src.database.models import AssetBenchmarkHistory, Benchmark
from src.importers.import_utils import extract_assets_as_list, commit_assets_to_db
from src.routes.update_history import log_benchmark_update


async def import_benchmarks_data_to_db(
    db: Session, excel_file: ExcelFile, file_name: str, current_user: dict
):
    benchmarks_df = excel_file.parse("Cascade 3 Benchmarks")
    assets_list = await extract_assets_as_list(benchmarks_df)
    benchmarks_list = await _compute_benchmarks(benchmarks_df)
    # Add assets into database from 'Cascade 3 Benchmarks' sheet
    asset_ids = await commit_assets_to_db(db, assets_list)
    # Add benchmarks into database from 'Cascade 3 Benchmarks' sheet
    benchmark_ids = await commit_benchmarks_to_db(db, benchmarks_list)
    asset_benchmark_ids = await _compute_asset_benchmark_history(
        benchmarks_df, asset_ids, benchmark_ids
    )
    await commit_asset_benchmark_history_to_db(db, asset_benchmark_ids)
    await log_benchmark_update(db, file_name, current_user)
    db.commit()


async def _compute_benchmarks(df: pd.DataFrame) -> list[str]:
    benchmark_name_column = df["Descr"].dropna().astype(str)
    benchmark_names = benchmark_name_column[benchmark_name_column != "-"]
    benchmarks_list = benchmark_names.tolist()
    return benchmarks_list


async def _compute_asset_benchmark_history(
    df: pd.DataFrame, asset_ids, benchmark_ids
) -> list[Tuple[int, int]]:
    asset_benchmark_history = []  # [(asset_id, benchmark_id)]
    for asset_name in asset_ids:
        filtered_row = df[df["Asset"] == asset_name]
        benchmark_name = filtered_row["Descr"].values[0]
        if benchmark_name == "-":
            continue
        benchmark_id = benchmark_ids[benchmark_name]
        asset_id = asset_ids[asset_name]
        asset_benchmark_history.append((asset_id, benchmark_id))
    return asset_benchmark_history


async def commit_benchmarks_to_db(
    session: Session, benchmarks_names: List[str]
) -> Dict[str, int]:
    benchmarks = (
        session.query(Benchmark).filter(Benchmark.name.in_(benchmarks_names)).all()
    )
    existing_benchmark_names = [benchmark.name for benchmark in benchmarks]
    missing_benchmark_names = set(benchmarks_names) - set(existing_benchmark_names)

    missing_benchmark_names = await _add_missing_benchmarks_to_db(
        session, missing_benchmark_names
    )
    benchmarks.extend(missing_benchmark_names)

    session.commit()
    benchmark_ids: Dict[str, int] = {
        benchmark.name: benchmark.id for benchmark in benchmarks
    }
    return benchmark_ids


async def _add_missing_benchmarks_to_db(
    session: Session, missing_benchmark_names: Set[str]
) -> List[Benchmark]:
    benchmarks = []
    for benchamrk_name in missing_benchmark_names:
        benchmark = Benchmark(name=benchamrk_name)
        benchmarks.append(benchmark)
    session.add_all(benchmarks)
    return benchmarks


async def commit_asset_benchmark_history_to_db(
    session: Session, asset_benchmark_ids: List[Tuple[int, int]]
):
    asset_benchmark_history = (
        session.query(AssetBenchmarkHistory)
        .filter(
            tuple_(
                AssetBenchmarkHistory.asset_id, AssetBenchmarkHistory.benchmark_id
            ).in_(asset_benchmark_ids)
        )
        .all()
    )
    existing_asset_benchmark_ids = [
        (asset_benchmark_ids.asset_id, asset_benchmark_ids.benchmark_id)
        for asset_benchmark_ids in asset_benchmark_history
    ]
    missing_asset_benchmark_ids = set(asset_benchmark_ids) - set(
        existing_asset_benchmark_ids
    )

    await _add_missing_asset_benchmark_history_to_db(
        session, missing_asset_benchmark_ids
    )

    session.commit()


async def _add_missing_asset_benchmark_history_to_db(
    session: Session, missing_asset_benchmark_ids: Set[Tuple[int, int]]
) -> List[AssetBenchmarkHistory]:
    asset_benchmark_history = []
    for asset_id_var, benchmark_id_var in missing_asset_benchmark_ids:
        asset_benchmark = AssetBenchmarkHistory(
            asset_id=asset_id_var, benchmark_id=benchmark_id_var
        )
        asset_benchmark_history.append(asset_benchmark)
    session.add_all(asset_benchmark_history)
    return asset_benchmark_history
