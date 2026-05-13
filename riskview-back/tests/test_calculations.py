import pytest
from calculations_package.calculations import RegionData, calculate_equity_returns


# Test data for the "USA" region, we use a function do get a new instance for each test
def get_test_region_usa():
    return RegionData(
        Region="USA",
        DVD_YLD_Year1=0.017523,
        BB_YLD_Year1=0.02414,
        Dilution=-0.012,
        Real_GDP=0.01918,
        Inflation_Year1_10=0.027416,
        Inflation_Year10plus=0.02665,
        Starting_CAPE=27,
        Target_CAPE=23,
        Repricing_Period=20,
    )


# Expected equity returns values for the first 80 years
expected_returns = [
    0.06948803222980948,
    0.06973463467501007,
    0.06998320953613035,
    0.0702337724694857,
    0.07048633925343939,
    0.07074092578930502,
    0.0709975481022651,
    0.07125622234228679,
    0.07151696478505065,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
    0.07177979183287997,
]


# Test the calculate_equity_returns method for the USA region
def test_calculate_equity_returns():
    region = get_test_region_usa()
    years = 80  # We will test for the first 80 years
    returns = calculate_equity_returns(region, years)
    for expected, actual in zip(expected_returns, returns):
        assert expected == actual, f"Expected {expected} but got {actual}"


# Edge Case Tests


# Test: Negative or zero values for DVD_YLD_Year1
def test_invalid_dvd_yld_year1():
    region = get_test_region_usa()
    region.DVD_YLD_Year1 = -1
    with pytest.raises(ValueError):
        calculate_equity_returns(region, 10)


# Test: Negative or zero values for BB_YLD_Year1
def test_invalid_bb_yld_year1():
    region = get_test_region_usa()
    region.BB_YLD_Year1 = -1
    with pytest.raises(ValueError):
        calculate_equity_returns(region, 10)


# Test: Invalid Repricing_Period (Zero or Negative)
def test_invalid_repricing_period():
    region = get_test_region_usa()
    region.Repricing_Period = -1
    with pytest.raises(ValueError):
        calculate_equity_returns(region, 10)


# Test: Invalid Starting_CAPE (Zero or Negative)
def test_invalid_starting_cape():
    region = get_test_region_usa()
    region.Starting_CAPE = -1
    with pytest.raises(ValueError):
        calculate_equity_returns(region, 10)


# Test: Invalid year range (Below 1)
def test_invalid_year_range_below_1():
    region = get_test_region_usa()
    with pytest.raises(ValueError):
        calculate_equity_returns(region, 0)


# Test: Invalid year range (Above 80)
def test_invalid_year_range_above_80():
    region = get_test_region_usa()
    with pytest.raises(ValueError):
        calculate_equity_returns(region, 81)
