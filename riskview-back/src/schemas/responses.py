from datetime import date
from typing import List

from pydantic import BaseModel, condecimal

from src.enums import Currency, UpdateType, UserRole


class AssetResponse(BaseModel):
    id: int
    name: str
    currency: str

    class Config:
        from_attributes = True


class AssetVisibility(BaseModel):
    id: int
    name: str
    currency: str
    visible: bool

    class Config:
        from_attributes = True


class RegionReturnRow(BaseModel):
    region: str
    income_yield: float
    growth: float
    valuation: float
    avg_local_expected_return_10y: float
    avg_local_expected_return_80y: float


class EquityTableResponse(BaseModel):
    rows: List[RegionReturnRow]


class FixedIncomeTableRow(BaseModel):
    asset: str
    currency: str
    mean: float
    carry: float
    rolldown: float
    curve_change: float
    fx: float
    expected_loss: float


class FixedIncomeTableResponse(BaseModel):
    rows: List[FixedIncomeTableRow]


class CapmReturnDecompositionResponse(BaseModel):
    asset: str
    currency: Currency
    risk_free_rate: condecimal(max_digits=10, decimal_places=4)
    beta: condecimal(max_digits=10, decimal_places=4)
    risk_premium: condecimal(max_digits=10, decimal_places=4)
    expected_return: condecimal(max_digits=10, decimal_places=4)


class Token(BaseModel):
    access_token: str
    token_type: str
    roles: List[UserRole]
    username: str


class CoreEquityDecompositionResponse(BaseModel):
    asset: str
    currency: str
    asset_id: int
    income_yield: float
    economic_growth: float
    pe_return: float
    total_return: float


class FixedIncomeReturnResponse(BaseModel):
    asset: str
    currency: str
    carry: float
    rolldown: float
    curve_change: float
    expected_loss: float
    fx_return: float
    total_return: float

    class Config:
        from_attributes = True


class AssetResponseForAssetUniverse(BaseModel):
    asset_name: str
    asset_id: int

    class Config:
        from_attributes = True


class CustomAssetUniverseResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


class ValueEvolutionResponse(BaseModel):
    asset_id: int
    decomposition_value: str
    value: float


class UpdateHistoryResponse(BaseModel):
    type: UpdateType
    reference: str
    user: str
    date: date
