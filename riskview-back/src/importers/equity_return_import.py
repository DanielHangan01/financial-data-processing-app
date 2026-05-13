from datetime import date
from typing import Dict, Any

import pandas as pd

from src.database.database import Session
from src.enums import REGION_SHEET_MAP, REGION_ASSET_NAME_MAP
from src.importers.import_utils import commit_reference_date_to_db, commit_assets_to_db
from src.database.models import DataCMM, EquityCompositeReturnDecomposition
from src.routes.update_history import log_file_upload


async def import_equity_return_data_to_db(
    db: Session,
    excel_data: Dict[Any, pd.DataFrame],
    reference_date: date,
    file_name: str,
    current_user: dict,
):
    data_cmm = excel_data["Data_CMM"]
    countries = data_cmm.loc[
        : data_cmm["Region"].isna().idxmax() - 1, "Region"
    ].tolist()
    reference_date_id = await commit_reference_date_to_db(db, reference_date)
    asset_ids = await commit_assets_to_db(
        db, [REGION_ASSET_NAME_MAP.get(country) for country in countries]
    )
    await _import_data_cmm(data_cmm, countries, db, asset_ids, reference_date_id)
    for country in countries:
        sheet_for_country = excel_data[REGION_SHEET_MAP.get(country)]
        for index, row in sheet_for_country.iloc[0:].iterrows():
            data_entry = EquityCompositeReturnDecomposition(
                asset_id=asset_ids.get(REGION_ASSET_NAME_MAP.get(country)),
                reference_date_id=reference_date_id,
                year_index=row["Year"],
                income_yield=row["Income"],
                economic_growth=row["Growth"],
                pe_return=row["Valuation"],
            )
            db.add(data_entry)
    await log_file_upload(db, file_name, current_user)
    db.commit()


async def _import_data_cmm(
    data_cmm: pd.DataFrame,
    countries: list,
    session: Session,
    asset_ids: dict[str, int],
    reference_date_id: int,
) -> None:
    yellow_columns = [
        "DVD_YLD_Year1",
        "BB_YLD_Year1",
        "Dilution",
        "Real_GDP",
        "Inflation_Year1-10",
        "Inflation_Year10+",
        "Starting_CAPE",
        "Target_CAPE",
        "Repricing_Period",
    ]
    for i in range(len(countries)):
        country_data = data_cmm[
            data_cmm["Region"].notna() & data_cmm["Region"].isin(countries)
        ][yellow_columns]
        if not country_data.empty:
            country_data_dict = country_data.iloc[i].to_dict()
            data_entry = DataCMM(
                asset_id=asset_ids.get(REGION_ASSET_NAME_MAP.get(countries[i])),
                reference_date_id=reference_date_id,
                dvd_yld_year1=float(country_data_dict.get("DVD_YLD_Year1")),
                bb_yld_year1=float(country_data_dict.get("BB_YLD_Year1")),
                dilution=float(country_data_dict.get("Dilution")),
                real_gdp=float(country_data_dict.get("Real_GDP")),
                inflation_year1_10=float(country_data_dict.get("Inflation_Year1-10")),
                inflation_year10_plus=float(country_data_dict.get("Inflation_Year10+")),
                starting_cape=float(country_data_dict.get("Starting_CAPE")),
                target_cape=float(country_data_dict.get("Target_CAPE")),
                repricing_period=float(country_data_dict.get("Repricing_Period")),
            )
            session.add(data_entry)
