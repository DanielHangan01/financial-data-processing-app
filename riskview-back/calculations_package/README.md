## **Overview**

This code provides tools to project and calculate equity returns for specific regions over an 80-year period. This documentation describes each function, its parameters, and usage.

### **Key Notes:**

- The `RegionData` class serves as a structured data container for each region's parameters.
- The `calculate_equity_returns` function is the main funtion, it calls `generate_region_projection` to calculate the returns for a specified region over the desired time frame.
- To apply percentage formatting to the results, uncomment the `apply_percentage_formatting` line in the `generate_region_projection` function.

## **Functions**

### 1. `calculate_equity_returns(data_cmm: RegionData, years: int)`

- **Purpose**: Retrieves the total return projections for a specific region over the given number of years.
- **Parameters**:
    - `data_cmm` (RegionData) — An instance of the `RegionData` class containing the region's data.
    - `years` (int) — The number of years for which to generate the equity returns.
- **Returns**:
    - `list` — A list containing the total return projections for the specified region for the given number of years.

### 2. `generate_region_projection(data_cmm: RegionData)`

- **Purpose**: Generates an 80-year projection for a given region (Blue Sheets)
- **Parameters**:
    - `data_cmm` (RegionData) — An instance of the `RegionData` class containing the following attributes:
        - `Region`: The region for which projections are generated.
        - `DVD_YLD_Year1`: The dividend yield in the first year.
        - `BB_YLD_Year1`: The buyback yield in the first year.
        - `Dilution`: The expected dilution factor.
        - `Real_GDP`: The expected real GDP growth.
        - `Inflation_Year1_10`: Inflation for the first 10 years.
        - `Inflation_Year10plus`: Inflation after 10 years.
        - `Starting_CAPE`: The starting CAPE value.
        - `Target_CAPE`: The target CAPE value.
        - `Repricing_Period`: The period (in years) for CAPE repricing.
- **Returns**:
    - `DataFrame` — A pandas `DataFrame` containing the projections for each year (from year 1 to year 80) (Blue Sheet)

### 3. `calculate_annual_pe_return(target_cape, starting_cape, repricing_period)`

- **Purpose**: Calculates the annualized pe return based on the change in the CAPE ratio over the specified repricing period.
- **Parameters**:
    - `target_cape` (float) — The target CAPE value.
    - `starting_cape` (float) — The starting CAPE value.
    - `repricing_period` (int) — The repricing period in years.
- **Returns**:
    - `float` — The annualized PE return

### 4. `apply_percentage_formatting(df)`

- **Purpose**: Formats the columns of a `DataFrame` as percentages, with two decimal places.
- **Parameters**:
    - `DataFrame` — DataFrame containing numeric data to be formatted as percentages.
- **Returns**:
    - `DataFrame` — DataFrame with percentage-formatted columns.

**Note**: To apply percentage formatting, uncomment the `apply_percentage_formatting` line in `generate_region_projection`.

## **Additional Details**

Further detailed explanations of this package are provided in the comments within the `calculations.py` script in the `calculations_package` of the `riskview-back` repository.
 
