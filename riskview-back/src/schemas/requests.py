from datetime import date
from typing import List

from pydantic import BaseModel


class FixedIncomeValue(BaseModel):
    year: int
    value: float


class FixedIncomeParams(BaseModel):
    quarterly: List[FixedIncomeValue]
    yearly: List[FixedIncomeValue]


class EquityParams(BaseModel):
    dividend_yield: float
    bond_yield: float
    dilution: float
    real_gdp: float
    inflation_year1_10: float
    inflation_year10_plus: float
    starting_cape: int
    target_cape: int
    repricing_period: int


class RegionEquityParams(BaseModel):
    region: str
    dividend_yield: float
    bond_yield: float
    dilution: float
    real_gdp: float
    inflation_year1_10: float
    inflation_year10_plus: float
    starting_cape: float
    target_cape: float
    repricing_period: int


class EquityTableRequest(BaseModel):
    regions: List[RegionEquityParams]


class FixedIncomeYearValue(BaseModel):
    year: int
    value: float


class FixedIncomeRegionParams(BaseModel):
    region: str
    quarterly: List[FixedIncomeYearValue]
    yearly: List[FixedIncomeYearValue]


class FixedIncomeTableRequest(BaseModel):
    regions: List[FixedIncomeRegionParams]


class AssetVisibilityUpdate(BaseModel):
    asset_id: int
    visible: bool


class RegisterData(BaseModel):
    email: str
    username: str
    password: str


class LoginData(BaseModel):
    email: str
    password: str


class SetExplanatoryTextRequest(BaseModel):
    reference_date: date
    explanatory_text: str


class CustomAssetUniversePutRequest(BaseModel):
    name: str
    assets: List[int]
