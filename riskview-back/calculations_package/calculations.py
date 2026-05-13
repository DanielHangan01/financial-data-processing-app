from dataclasses import dataclass
import pandas as pd

# Version 1.2
# This version includes 4 methods:
# - `calculate_annual_pe_return` calculate annualized PE return respectively.
# - `generate_region_projection` generates projections for a region over an 80-year period (blue sheets).
# - `apply_percentage_formatting` formats the numeric output as percentages.
# - `calculate_equity_returns` retrieves projections for a specific region and generates returns over the given year span.


@dataclass
class RegionData:
    Region: str
    DVD_YLD_Year1: float
    BB_YLD_Year1: float
    Dilution: float
    Real_GDP: float
    Inflation_Year1_10: float
    Inflation_Year10plus: float
    Starting_CAPE: float
    Target_CAPE: float
    Repricing_Period: int


# Method to generate projections for a specific region
def generate_region_projection(data_cmm: RegionData):
    # Extract values
    pe = calculate_annual_pe_return(
        data_cmm.Target_CAPE, data_cmm.Starting_CAPE, data_cmm.Repricing_Period
    )
    div_yield = data_cmm.DVD_YLD_Year1
    bb_yield = data_cmm.BB_YLD_Year1
    dilution = data_cmm.Dilution
    inflation = data_cmm.Inflation_Year1_10
    gdp = data_cmm.Real_GDP
    valuation = pe
    total_return = 0
    results = []

    # Generate projections for each of the 80 years
    for year in range(1, 81):
        if year > 1:
            div_yield /= 1 + pe
            bb_yield /= 1 + pe
            dilution /= 1 + pe

        # Calculate income, growth, and total return
        income = (1 + div_yield) * (1 + bb_yield) * (1 + dilution) - 1
        growth = (1 + inflation) * (1 + gdp) - 1

        # Calculate total return
        if year <= 10:
            total_return = (1 + income) * (1 + growth) * (1 + valuation) - 1

        results.append(
            {
                "Region": data_cmm.Region,
                "Year": year,
                "Inflation": inflation,
                "GDP": gdp,
                "PE": pe,
                "Div Yield": div_yield,
                "BB Yield": bb_yield,
                "Dilution": dilution,
                "Income": income,
                "Growth": growth,
                "Valuation": valuation,
                "Total Return": total_return,
            }
        )

    result_data_frame = pd.DataFrame(results)

    # Uncomment this to apply percentage formatting
    # apply_percentage_formatting(result_data_frame)

    return result_data_frame


def calculate_annual_pe_return(target_cape, starting_cape, repricing_period):
    # Calculates the annualized PE return over a given repricing period.
    return ((1 + ((target_cape / starting_cape) - 1)) ** (1 / repricing_period)) - 1


def apply_percentage_formatting(df):
    # Formats all columns in the DataFrame (excluding 'Year') as percentages with two decimal places.
    for column in df.columns:
        if column != "Year":
            df[column] = (df[column] * 100).round(2).astype(str) + "%"
    return df


def calculate_equity_returns(data_cmm: RegionData, years: int):
    # Generates total returns for a specific region over the specified number of years.

    # Validates Inputs
    if data_cmm.DVD_YLD_Year1 <= 0:
        raise ValueError("DVD_YLD_Year1 must be positive")
    if data_cmm.BB_YLD_Year1 <= 0:
        raise ValueError("BB_YLD_Year1 must be positive")
    if data_cmm.Repricing_Period <= 0:
        raise ValueError("Repricing_period must be positive")
    if data_cmm.Starting_CAPE <= 0:
        raise ValueError("Starting_CAPE must be positive")
    if data_cmm.Target_CAPE <= 0:
        raise ValueError("Target_CAPE must be positive")
    if not (1 <= years <= 80):
        raise ValueError("Years must be between 1 and 80")

    projections_data_frame = generate_region_projection(data_cmm)
    return projections_data_frame["Total Return"].iloc[:years].tolist()
