from typing import List, Dict, Union, Tuple
from datetime import date
import numpy as np
import pandas as pd
from pandas.io.excel._base import ExcelFile

from src.database.database import Session
from src.database.models import FixedIncomeReturnDecomposition, CapmReturnDecomposition
from src.importers.import_utils import (
    commit_assets_to_db,
    commit_reference_date_to_db,
    extract_assets_as_list,
)

from sqlalchemy import tuple_

from src.routes.update_history import log_file_upload


async def import_validation_report_file(
    db: Session,
    excel_file: ExcelFile,
    reference_date: date,
    file_name: str,
    current_user: dict,
):
    await import_return_decomposition_data_to_db(
        db, excel_file, reference_date, "Betas And Risk Premia", CapmReturnDecomposition
    )
    await import_return_decomposition_data_to_db(
        db,
        excel_file,
        reference_date,
        "ReturnDecomp 1-10Y",
        FixedIncomeReturnDecomposition,
    )
    await log_file_upload(db, file_name, current_user)
    db.commit()


async def import_return_decomposition_data_to_db(
    db: Session,
    excel_file: ExcelFile,
    reference_date: date,
    sheet_name: str,
    model: Union[CapmReturnDecomposition, FixedIncomeReturnDecomposition],
):
    df = excel_file.parse(sheet_name)
    assets_list = await extract_assets_as_list(df)
    reference_date_id = await commit_reference_date_to_db(db, reference_date)
    asset_ids = await commit_assets_to_db(db, assets_list)
    if model == CapmReturnDecomposition:
        ret_decomp_list = await _compute_capm_ret_decomp(
            df,
            asset_ids,
            reference_date_id,
        )
        await commit_ret_decomp_to_db(db, ret_decomp_list, CapmReturnDecomposition)
    if model == FixedIncomeReturnDecomposition:
        ret_decomp_list = await _compute_fi_ret_decomp(
            df,
            asset_ids,
            reference_date_id,
        )
        await commit_ret_decomp_to_db(
            db, ret_decomp_list, FixedIncomeReturnDecomposition
        )


async def commit_ret_decomp_to_db(
    session: Session,
    ret_decomp_list: List[Dict[str, Union[int, float]]],
    model: Union[FixedIncomeReturnDecomposition, CapmReturnDecomposition],
):
    asset_year_index_tuples = await _couple_return_decomp_with_unique_constraint(
        ret_decomp_list
    )
    ret_decomp_list_from_db = (
        session.query(model)
        .filter(
            tuple_(
                model.asset_id,
                model.reference_date_id,
                model.year_index,
            ).in_(asset_year_index_tuples)
        )
        .all()
    )
    existing_decomp_tuples = [
        (
            asset_year_index_tuples.asset_id,
            asset_year_index_tuples.reference_date_id,
            asset_year_index_tuples.year_index,
        )
        for asset_year_index_tuples in ret_decomp_list_from_db
    ]
    if model == FixedIncomeReturnDecomposition:
        await _add_missing_ret_decomp_to_db(
            session,
            ret_decomp_list,
            existing_decomp_tuples,
            FixedIncomeReturnDecomposition,
        )
    if model == CapmReturnDecomposition:
        await _add_missing_ret_decomp_to_db(
            session, ret_decomp_list, existing_decomp_tuples, CapmReturnDecomposition
        )
    session.commit()


async def _add_missing_ret_decomp_to_db(
    session: Session,
    return_decomposition_list: List[Dict[str, Union[int, float]]],
    existing_ret_decomp_tuples: List[Tuple[int, int, int]],
    model: Union[FixedIncomeReturnDecomposition, CapmReturnDecomposition],
) -> List[Union[FixedIncomeReturnDecomposition, CapmReturnDecomposition]]:
    ret_decomp_list = []
    for ret_decomp in return_decomposition_list:
        asset_id = ret_decomp["asset_id"]
        reference_date_id = ret_decomp["reference_date_id"]
        year_index = ret_decomp["year_index"]
        if (
            asset_id,
            reference_date_id,
            year_index,
        ) not in existing_ret_decomp_tuples:
            ret_decomp_obj = model(**ret_decomp)
            ret_decomp_list.append(ret_decomp_obj)
    session.add_all(ret_decomp_list)
    return ret_decomp_list


async def _compute_fi_ret_decomp(
    df: pd.DataFrame, asset_ids: List[int], reference_date_id: int
) -> List[Dict[str, Union[int, float]]]:
    df = await _insert_asset_id_column(df, asset_ids)
    df = await _insert_reference_date_id_column(df, reference_date_id)
    df = await _insert_year_index_column(df)

    df["fx_return"] = df["FX IR Diff"] + df["FX Corr Effect"]
    df.rename(
        columns={
            "Pure Carry": "carry",
            "Rolldown": "rolldown",
            "Curve Change": "curve_change",
            "Expected Loss": "expected_loss",
        },
        inplace=True,
    )
    # Droping the unnecessary column from the data frame
    df = df[
        [
            "asset_id",
            "reference_date_id",
            "year_index",
            "carry",
            "rolldown",
            "curve_change",
            "expected_loss",
            "fx_return",
        ]
    ]
    df = df.fillna(0.00)

    fixed_income_ret_decomp_list = df.to_dict(orient="records")
    return fixed_income_ret_decomp_list


async def _compute_capm_ret_decomp(
    df: pd.DataFrame, asset_ids: List[int], reference_date_id: int
) -> List[Dict[str, Union[int, float]]]:
    df = await _insert_asset_id_column(df, asset_ids)
    df = await _insert_reference_date_id_column(df, reference_date_id)
    df = await _insert_year_index_column(df)
    df = await _insert_expected_return_column(df)

    df.rename(
        columns={
            "Cash": "risk_free_rate",
            "Beta": "beta",
            "Risk Premium": "risk_premium",
            "Expected Return": "expected_return",
        },
        inplace=True,
    )
    # Droping the unnecessary column from the data frame
    df = df[
        [
            "asset_id",
            "reference_date_id",
            "year_index",
            "risk_free_rate",
            "beta",
            "risk_premium",
            "expected_return",
        ]
    ]
    df = df.fillna(0.00)

    capm_ret_decomp_list = df.to_dict(orient="records")
    return capm_ret_decomp_list


async def _couple_return_decomp_with_unique_constraint(
    ret_decomp_list: List[Dict[str, Union[int, float]]],
) -> Tuple[int, int, int]:
    tuples = [
        (
            ret_decomp["asset_id"],
            ret_decomp["reference_date_id"],
            ret_decomp["year_index"],
        )
        for ret_decomp in ret_decomp_list
    ]
    return tuples


async def _insert_asset_id_column(
    df: pd.DataFrame, asset_ids: List[int]
) -> pd.DataFrame:
    df["asset_id"] = df["Asset"].map(asset_ids)
    return df


async def _insert_reference_date_id_column(
    df: pd.DataFrame, reference_date_id: int
) -> pd.DataFrame:
    df["reference_date_id"] = reference_date_id
    return df


async def _insert_year_index_column(df: pd.DataFrame) -> pd.DataFrame:
    # Duplicating each row 10 times, once for each year_index value in [1, 10] (inclusive).
    year_index = range(1, 11)
    year_index_array = np.tile(year_index, len(df))
    df = df.loc[df.index.repeat(len(year_index))].reset_index(drop=True)
    df["year_index"] = year_index_array
    return df


async def _insert_expected_return_column(df: pd.DataFrame) -> pd.DataFrame:
    df["expected_return"] = df["Cash"] + df["Beta"] * df["Risk Premium"]
    return df
