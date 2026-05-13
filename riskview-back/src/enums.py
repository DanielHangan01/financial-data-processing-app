from enum import Enum


class RiskReturnTimeInterval(Enum):
    YEARLY = "yearly"
    MONTHLY = "monthly"


class AssetClass(Enum):
    CASH = "cash"
    BONDS = "bonds"
    EQUITIES = "equities"
    MISC = "misc"
    PRIVATE = "private"


class Currency(Enum):
    USD = "USD"
    EUR = "EUR"
    HEUR = "HEUR"
    GBP = "GBP"
    CNY = "CNY"
    LOC = "LOC"
    TWD = "TWD"
    JPY = "JPY"


class UpdateType(Enum):
    EXPLANATORY_TEXT_UPDATE = "explanatory-text-update"
    FILE_UPLOAD = "file-upload"
    ASSET_VISIBILITY_CHANGE = "asset-visibility-change"
    ASSET_UNIVERSE_UPDATE = "asset-universe-update"
    BENCHMARKS_UPDATE = "benchmarks-update"


ASSET_CLASS_MAP = {
    "Commodities": AssetClass.EQUITIES,
    "Corp Bonds AA 10 Years": AssetClass.BONDS,
    "Corp Bonds AA 15 Years": AssetClass.BONDS,
    "Corp Bonds AA 4 Years": AssetClass.BONDS,
    "EFFAS EMU Gov Bonds 1-5 Years": AssetClass.BONDS,
    "EFFAS US Gov Bonds 1-5 Years": AssetClass.BONDS,
    "EMU Aggregate Bonds": AssetClass.BONDS,
    "EMU Corp Bonds": AssetClass.BONDS,
    "EMU Corp Bonds 1-3 Years": AssetClass.BONDS,
    "EMU Corp Bonds 5+ Years": AssetClass.BONDS,
    "EMU Corp Bonds 7+ Years": AssetClass.BONDS,
    "EMU Corp Bonds ex Financials": AssetClass.BONDS,
    "EMU Covered Bonds": AssetClass.BONDS,
    "EMU Covered Bonds AA+ 1-12 Years": AssetClass.BONDS,
    "EMU Covered Bonds AA+ 1-7 Years": AssetClass.BONDS,
    "EMU Gov Bonds": AssetClass.BONDS,
    "EMU Gov Bonds 0-1 Years": AssetClass.BONDS,
    "EMU Gov Bonds 1-10 Years": AssetClass.BONDS,
    "EMU Gov Bonds 10+ Years": AssetClass.BONDS,
    "EMU Gov Bonds 15+ Years": AssetClass.BONDS,
    "EMU Gov Bonds AAA 1-10 Years": AssetClass.BONDS,
    "EMU Gov Bonds AAA-AA 1-10 Years": AssetClass.BONDS,
    "EMU Gov Bonds ex Germany": AssetClass.BONDS,
    "EMU High Yield BB-B Constrained ex Financials Bonds": AssetClass.BONDS,
    "EMU High Yield Constrained Bonds": AssetClass.BONDS,
    "EMU Inflation-Linked Bonds": AssetClass.BONDS,
    "EMU Pfandbriefe Bonds": AssetClass.BONDS,
    "EMU Pfandbriefe Bonds 1-10 Years": AssetClass.BONDS,
    "EUR Cash": AssetClass.CASH,
    "EURIBOR 3M": AssetClass.CASH,
    "Emerging Market Corp Bonds HC": AssetClass.BONDS,
    "Emerging Market Corp Bonds IG HC": AssetClass.BONDS,
    "Emerging Market Gov Bonds HC": AssetClass.BONDS,
    "Emerging Market Gov Bonds LC": AssetClass.BONDS,
    "Equities AC Asia Pacific ex Japan": AssetClass.EQUITIES,
    "Equities AC World": AssetClass.EQUITIES,
    "Equities AC World ex US": AssetClass.EQUITIES,
    "Equities China": AssetClass.EQUITIES,
    "Equities Developed Pacific": AssetClass.EQUITIES,
    "Equities Developed World": AssetClass.EQUITIES,
    "Equities Developed World Ex Financials": AssetClass.EQUITIES,
    "Equities Developed World Small Cap": AssetClass.EQUITIES,
    "Equities Developed World ex EMU": AssetClass.EQUITIES,
    "Equities Developed World ex Europe": AssetClass.EQUITIES,
    "Equities EMU": AssetClass.EQUITIES,
    "Equities Emerging Markets": AssetClass.EQUITIES,
    "Equities Europe": AssetClass.EQUITIES,
    "Equities Europe Small Cap": AssetClass.EQUITIES,
    "Equities Germany": AssetClass.EQUITIES,
    "Equities Japan": AssetClass.EQUITIES,
    "Equities North America": AssetClass.EQUITIES,
    "Equities Taiwan": AssetClass.EQUITIES,
    "Equities UK": AssetClass.EQUITIES,
    "Equities US": AssetClass.EQUITIES,
    "Equities US Large Cap": AssetClass.EQUITIES,
    "Equities US Small Cap": AssetClass.EQUITIES,
    "European Private Credit II": AssetClass.PRIVATE,
    "European Private Credit III": AssetClass.PRIVATE,
    "German Gov Bonds": AssetClass.BONDS,
    "German Gov Bonds 1-10 Years": AssetClass.BONDS,
    "German Gov Bonds 10+ Years": AssetClass.BONDS,
    "Global Aggregate Bonds": AssetClass.BONDS,
    "Global Convertible Bonds": AssetClass.MISC,
    "Global Convertible Bonds IG": AssetClass.MISC,
    "Global Corp Bonds": AssetClass.BONDS,
    "Global Corp Bonds ex Japan": AssetClass.BONDS,
    "Global Corp Bonds ex Japan ex Financials": AssetClass.BONDS,
    "Global Gov Bonds": AssetClass.BONDS,
    "Global Gov Bonds ex EMU": AssetClass.BONDS,
    "Global Gov Bonds ex Japan": AssetClass.BONDS,
    "Global High Yield Constrained Bonds": AssetClass.BONDS,
    "Gov Bonds AA 10 Years": AssetClass.BONDS,
    "Gov Bonds AA 15 Years": AssetClass.BONDS,
    "Gov Bonds AA 4 Years": AssetClass.BONDS,
    "Gov Bonds AAA 10 Years": AssetClass.BONDS,
    "Gov Bonds AAA 15 Years": AssetClass.BONDS,
    "Gov Bonds AAA 4 Years": AssetClass.BONDS,
    "Inflation Index": AssetClass.MISC,
    "Inflation Index GBP": AssetClass.MISC,
    "Infrastructure Equity Core Plus": AssetClass.PRIVATE,
    "Infrastructure Equity Value Add": AssetClass.PRIVATE,
    "Infrastructure and Energy Transition Debt Core Plus Europe": AssetClass.PRIVATE,
    "Infrastructure and Energy Transition Debt Core Plus North America": AssetClass.PRIVATE,
    "Infrastructure and Energy Transition Debt Value Add Europe": AssetClass.PRIVATE,
    "Infrastructure and Energy Transition Debt Value Add North America": AssetClass.PRIVATE,
    "Pan-European Corp Bonds": AssetClass.BONDS,
    "Pan-European Gov Bonds 1-3 Years": AssetClass.BONDS,
    "Private Debt Europe": AssetClass.PRIVATE,
    "Private Debt Global": AssetClass.PRIVATE,
    "Private Debt Global Opportunistic": AssetClass.PRIVATE,
    "Private Debt Senior Europe": AssetClass.BONDS,
    "Private Equity Asia": AssetClass.PRIVATE,
    "Private Equity Europe": AssetClass.PRIVATE,
    "Private Equity Global": AssetClass.PRIVATE,
    "Private Equity US": AssetClass.PRIVATE,
    "REIT Developed World": AssetClass.EQUITIES,
    "Real Estate Equity Core Europe": AssetClass.PRIVATE,
    "Real Estate Equity Core Global": AssetClass.PRIVATE,
    "US Corp Bonds": AssetClass.BONDS,
    "US Corp Bonds 1-10 Years": AssetClass.BONDS,
    "US Corp Bonds 10+ Years": AssetClass.BONDS,
    "US Corp Bonds AAA-A 10+ Years": AssetClass.BONDS,
    "US Gov Bonds": AssetClass.BONDS,
    "US Gov Bonds 1-3 Years": AssetClass.BONDS,
    "US High Yield Constrained Bonds": AssetClass.BONDS,
    "US Senior Loans": AssetClass.BONDS,
    "USD Cash": AssetClass.CASH,
    "Volatility": AssetClass.MISC,
    "ZCB ILBI 10Y": AssetClass.MISC,
    "ZCB Nominal 10Y": AssetClass.MISC,
}

REGION_SHEET_MAP = {
    "USA": "USA",
    "EMU": "EMU",
    "UK": "UK",
    "JP": "JP",
    "MSCI EM": "EM",
    "China": "CN",
    "Taiwan": "TW",
}

REGION_ASSET_NAME_MAP = {
    "USA": "Equities US USD",
    "EMU": "Equities EMU EUR",
    "UK": "Equities UK GBP",
    "JP": "Equities Japan JPY",
    "MSCI EM": "Equities Emerging Markets LOC",
    "China": "Equities China CNY",
    "Taiwan": "Equities Taiwan TWD",
}


class UserRole(str, Enum):
    POWER_USER = "poweruser"
    MAINTAINER = "maintainer"
