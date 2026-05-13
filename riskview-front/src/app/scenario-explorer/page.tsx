"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Typography,
  Box,
  Tooltip,
  TooltipProps,
  tooltipClasses,
  ClickAwayListener,
} from "@mui/material";
import CustomButton from "@/components/CustomButton";
import { ReturnTable, Row } from "@/components/Table";
import { Tabs, Tab } from "@/components/Tabs";
import EquityParameters, {
  EquityParams,
  RegionEquityParams,
} from "@/components/scenario-explorer/EquityParameters";
import FixedIncomeParameters, {
  FixedIncomeParams,
  RegionFixedIncomeParams,
} from "@/components/scenario-explorer/FixedIncomeParameters";
import ChangeHistoryModal from "@/components/modals/ChangeHistoryModal";
import { styled } from "@mui/material/styles";
import CustomDropdown, { DesignVariant } from "@/components/CustomDropdown";
import {
  fetchEquityParameters,
  fetchFixedIncomeParameters,
  calculateEquityTable,
  calculateFixedIncomeTable,
  validateToken,
} from "@/utils/api";
import { fetchReferenceDates } from "@/utils/api";
import Icon from "@/components/Icon";
import { formatPercentage } from "@/components/Table";
import { colorMap } from "@/components/ColorMap";
import theme from "@/styles/theme";
import { CustomChip } from "@/components/Chip";
import { CustomAssetUniverse } from "@/components/CustomAssetUniverse";
import { ExportData } from "@/components/ExportData";

const equityColumns = [
  { key: "region", label: "Region" },
  { key: "income_yield", label: "Income Yield", format: formatPercentage },
  { key: "growth", label: "Growth", format: formatPercentage },
  { key: "valuation", label: "Valuation", format: formatPercentage },
  {
    key: "avg_local_expected_return_10y",
    label: "Avg Expected Return 10Y",
    format: formatPercentage,
  },
  {
    key: "avg_local_expected_return_80y",
    label: "Avg Expected Return 80Y",
    format: formatPercentage,
  },
];

const fixedIncomeColumns = [
  { key: "asset", label: "Asset" },
  {
    key: "currency",
    label: "Currency",
    format: (value: string | number) => {
      const currency = String(value).toUpperCase();
      const color = colorMap[currency] || theme.palette.grey;
      return <CustomChip customcolor={color} label={currency} />;
    },
  },
  { key: "mean", label: "Mean", format: formatPercentage },
  { key: "carry", label: "Carry", format: formatPercentage },
  { key: "rolldown", label: "Rolldown", format: formatPercentage },
  { key: "curve_change", label: "Curve Change", format: formatPercentage },
  { key: "fx", label: "FX", format: formatPercentage },
  { key: "expected_loss", label: "Expected Loss", format: formatPercentage },
];

const changeHistoryColumns = [
  { key: "referenceDate", label: "Reference Date" },
  { key: "market", label: "Market" },
  { key: "value", label: "Value" },
  { key: "previousValue", label: "Previous Value" },
  { key: "updatedValue", label: "Updated Value" },
];

const CalendarIconForSelect = (props: React.SVGProps<SVGSVGElement>) => (
  <Icon name="calendar-days" size={26} className={props.className} />
);

const BlueTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.tooltip}`]: {
    backgroundColor: theme.palette.blue2[700],
    color: "white",
    boxShadow: "none",
    fontSize: theme.typography.h3.fontSize,
    maxWidth: 400,
    padding: theme.spacing(1),
    textAlign: "center",
  },
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.palette.blue2[700],
  },
}));

const REGIONS_LIST = ["EMU", "USA", "UK", "JP", "MSCI EM", "China", "Taiwan"];
const DEFAULT_REGION = "EMU";

const ScenarioExplorer = () => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = React.useState(false);

  React.useEffect(() => {
    const validateAuthorization = async () => {
      try {
        const validationResult = await validateToken();
        const roles = validationResult.roles;
        if (roles.includes("poweruser")) {
          setIsAuthorized(true);
        } else {
          router.back();
        }
      } catch {
        router.back();
      }
    };

    validateAuthorization();
  }, [router]);

  const [referenceDates, setReferenceDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");

  const [region, setRegion] = useState("EMU");
  const [isChangeHistoryOpened, setIsChangeHistoryOpened] = useState(false);

  interface ChangeParameter {
    value: string;
    previousValue: string;
    updatedValue: string;
  }

  interface ChangeHistory {
    [key: string]: ChangeParameter[];
  }
  const [changeHistory, setChangeHistory] = useState<ChangeHistory>({});

  const [termView, setTermView] = useState("3M Interest Rate");

  const [openTooltip, setOpenTooltip] = useState(false);

  const [equityParams, setEquityParams] = useState<EquityParams>({
    dividend_yield: 0,
    bond_yield: 0,
    dilution: 0,
    inflation_year1_10: 0,
    inflation_year10_plus: 0,
    real_gdp: 0,
    starting_cape: 0,
    target_cape: 0,
    repricing_period: 0,
  });

  const [fixedIncomeParams, setFixedIncomeParams] = useState<FixedIncomeParams>(
    {
      quarterly: Array(10).fill({ year: 0, value: 0 }),
      yearly: Array(10).fill({ year: 0, value: 0 }),
    }
  );

  // Default caches (store defaults fetched once per reference date).
  const defaultEquityCacheRef = useRef<Map<string, EquityParams>>(new Map());
  const defaultFixedIncomeCacheRef = useRef<Map<string, FixedIncomeParams>>(
    new Map()
  );

  // Store latest parameters before apply
  const previousEquityCacheRef = useRef<Map<string, EquityParams>>(new Map());
  const previousFixedIncomeCacheRef = useRef<Map<string, FixedIncomeParams>>(
    new Map()
  );

  // Working caches.
  const equityCacheRef = useRef<Map<string, EquityParams>>(new Map());
  const fixedIncomeCacheRef = useRef<Map<string, FixedIncomeParams>>(new Map());

  const [equityTableData, setEquityTableData] = useState<Row[]>([]);
  const [fixedIncomeTableData, setFixedIncomeTableData] = useState<Row[]>([]);
  const [originalFixedIncomeTableData, setOriginalFixedIncomeTableData] =
    useState<Row[]>([]);
  //todo:set originalFixedIncomeTableData somewhere

  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);
  const [availableAssets, setAvailableAssets] = useState<string[]>([]);
  const [availableCurrencies, setAvailableCurrencies] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<string>("Core Equity View");

  // Function to handle tab changes
  const handleTabChange = (tabName: string) => {
    setActiveTab(tabName);
  };

  // Extract assets and currencies when originalFixedIncomeTableData changes
  useEffect(() => {
    if (!originalFixedIncomeTableData.length) return;

    // Extract unique assets and currencies from the original fixed income data
    const assetSet = new Set<string>();
    const currencySet = new Set<string>();

    originalFixedIncomeTableData.forEach((row) => {
      const currency = String(row.currency);
      const asset = String(row.asset);
      const assetWithCurrency = `${currency} ${asset}`;

      assetSet.add(assetWithCurrency);
      currencySet.add(currency);
    });

    const assetList = Array.from(assetSet);
    const currencyList = Array.from(currencySet);

    setAvailableAssets(assetList);
    setAvailableCurrencies(currencyList);

    // Only set initial selections if they're empty
    if (selectedAssets.length === 0) setSelectedAssets(assetList);
    if (selectedCurrencies.length === 0) setSelectedCurrencies(currencyList);
  }, [originalFixedIncomeTableData]);

  // Load reference dates on mount
  useEffect(() => {
    async function loadDates() {
      try {
        const dates = await fetchReferenceDates("core-equity");
        const sortedDates = dates.sort(
          (a, b) => new Date(b).getTime() - new Date(a).getTime()
        );
        setReferenceDates(sortedDates);
        if (dates.length > 0) {
          setSelectedDate(sortedDates[0]);
        }
      } catch (error) {
        console.error("Error fetching reference dates:", error);
      }
    }
    loadDates();
  }, []);

  // Update the asset filter handler to just update the selections without filtering
  const handleAssetFilterApply = (
    newAssets: string[],
    newCurrencies: string[]
  ) => {
    // If nothing is selected, use all available options
    setSelectedAssets(newAssets.length === 0 ? availableAssets : newAssets);
    setSelectedCurrencies(
      newCurrencies.length === 0 ? availableCurrencies : newCurrencies
    );
  };

  // fetchAllDefaultsForDate => fetch eq + fi for ALL regions
  const fetchAllDefaultsForDate = useCallback(async (refDate: string) => {
    equityCacheRef.current.clear();
    fixedIncomeCacheRef.current.clear();
    previousEquityCacheRef.current.clear();
    previousFixedIncomeCacheRef.current.clear();
    defaultEquityCacheRef.current.clear();
    defaultFixedIncomeCacheRef.current.clear();
    setChangeHistory({});

    for (const reg of REGIONS_LIST) {
      const eqParams = await fetchEquityParameters(refDate, reg);

      for (const key in eqParams) {
        const typedKey = key as keyof EquityParams;
        if (typeof eqParams[typedKey] === "number") {
          eqParams[typedKey] = parseFloat(eqParams[typedKey].toFixed(2));
        }
      }

      equityCacheRef.current.set(reg, eqParams);
      previousEquityCacheRef.current.set(reg, eqParams);
      defaultEquityCacheRef.current.set(reg, eqParams);

      const fiParams = await fetchFixedIncomeParameters(refDate, reg);

      fiParams.quarterly.forEach((param) => {
        param.value = parseFloat(param.value.toFixed(2));
      });
      fiParams.yearly.forEach((param) => {
        param.value = parseFloat(param.value.toFixed(2));
      });

      fixedIncomeCacheRef.current.set(reg, fiParams);
      previousFixedIncomeCacheRef.current.set(reg, fiParams);
      defaultFixedIncomeCacheRef.current.set(reg, fiParams);
    }
    console.log("Fetched default eq + fi for all regions for date:", refDate);
  }, []);

  // Update calculateAllTables to not filter the data
  const calculateAllTables = useCallback(async () => {
    try {
      const regionEquityArray: RegionEquityParams[] = [];
      for (const reg of REGIONS_LIST) {
        const eq = equityCacheRef.current.get(reg);
        if (!eq) {
          console.warn(`No eqParams for region ${reg}, skipping it.`);
          continue;
        }
        regionEquityArray.push({
          region: reg,
          dividend_yield: eq.dividend_yield,
          bond_yield: eq.bond_yield,
          dilution: eq.dilution,
          real_gdp: eq.real_gdp,
          inflation_year1_10: eq.inflation_year1_10,
          inflation_year10_plus: eq.inflation_year10_plus,
          starting_cape: eq.starting_cape,
          target_cape: eq.target_cape,
          repricing_period: eq.repricing_period,
        });
      }

      if (regionEquityArray.length > 0) {
        const eqResult = await calculateEquityTable(regionEquityArray);
        setEquityTableData(
          (eqResult?.rows || []).map((row) => ({
            ...row,
            income_yield: Number(row.income_yield).toFixed(3),
            growth: Number(row.growth).toFixed(3),
            valuation: Number(row.valuation).toFixed(3),
            total_return: Number(row.total_return).toFixed(3),
            avg_local_expected_return_10y: Number(
              row.avg_local_expected_return_10y
            ).toFixed(3),
          }))
        );
      } else {
        console.warn("No equity data for any region => setting empty table");
        setEquityTableData([]);
      }

      const regionFixedIncomeArray: RegionFixedIncomeParams[] = [];
      for (const reg of REGIONS_LIST) {
        const fi = fixedIncomeCacheRef.current.get(reg);
        if (!fi) {
          console.warn(`No fiParams for region ${reg}, skipping it.`);
          continue;
        }
        regionFixedIncomeArray.push({
          region: reg,
          quarterly: fi.quarterly,
          yearly: fi.yearly,
        });
      }

      if (regionFixedIncomeArray.length > 0) {
        const fiResult = await calculateFixedIncomeTable(
          regionFixedIncomeArray
        );
        // Just set the original data, filtering will happen in handleApply
        setOriginalFixedIncomeTableData(fiResult?.rows || []);
        setFixedIncomeTableData(fiResult?.rows || []);
      } else {
        console.warn(
          "No fixed-income data for any region => setting empty table"
        );
        setOriginalFixedIncomeTableData([]);
        setFixedIncomeTableData([]);
      }
    } catch (error) {
      console.error("Error calculating all tables:", error);
    }
  }, []);

  // Whenever selectedDate changes => fetch defaults + calc
  useEffect(() => {
    if (!selectedDate) return;

    // Possibly set region, termView
    setRegion(DEFAULT_REGION);
    setTermView("3M Interest Rate");

    fetchAllDefaultsForDate(selectedDate)
      .then(() => {
        const eq = equityCacheRef.current.get(DEFAULT_REGION);
        if (eq) setEquityParams(eq);

        const fi = fixedIncomeCacheRef.current.get(DEFAULT_REGION);
        if (fi) setFixedIncomeParams(fi);

        calculateAllTables();
        setOriginalFixedIncomeTableData(fixedIncomeTableData);
      })
      .catch((err) => console.error("Error fetching or calc defaults:", err));
  }, [selectedDate, fetchAllDefaultsForDate, calculateAllTables]);

  const handleTooltipOpen = () => {
    setOpenTooltip(true);
  };

  const handleTooltipClose = () => {
    setOpenTooltip(false);
  };

  const handleReferenceDateChange = (newValue: string | string[]) => {
    if (typeof newValue === "string") {
      setSelectedDate(newValue);
      console.log("User selected reference date:", newValue);
    }
  };

  const handleRegionChange = (value: string | string[]) => {
    if (typeof value === "string") {
      setRegion(value);
      console.log("User selected region:", value);

      const eq = equityCacheRef.current.get(value);
      if (eq) setEquityParams(eq);
      const fi = fixedIncomeCacheRef.current.get(value);
      if (fi) setFixedIncomeParams(fi);
    }
  };

  const handleEquityParamChange = (field: string, val: number) => {
    setEquityParams((prev) => {
      const updated = { ...prev, [field]: parseFloat(val.toFixed(2)) };
      equityCacheRef.current.set(region, updated);
      console.log(
        "Updated eq param for region",
        region,
        field,
        parseFloat(val.toFixed(2))
      );
      return updated;
    });
  };

  const handleHistoryChange = (
    referenceDate: string,
    region: string,
    equityParams: EquityParams | undefined,
    previousEquityParams: EquityParams | undefined,
    fixedIncomeParams: FixedIncomeParams | undefined,
    previousFixedIncomeParams: FixedIncomeParams | undefined
  ) => {
    if (
      !equityParams ||
      !previousEquityParams ||
      !fixedIncomeParams ||
      !previousFixedIncomeParams
    ) {
      return [];
    }

    const equityChanges: ChangeParameter[] = Object.keys(equityParams).reduce(
      (acc, key) => {
        const currentValue = equityParams[key as keyof EquityParams];
        const originalValue = previousEquityParams[key as keyof EquityParams];

        if (currentValue !== originalValue) {
          acc.push({
            value: key,
            previousValue: Number(originalValue).toFixed(2).toString(),
            updatedValue: Number(currentValue).toFixed(2).toString(),
          });
        }

        return acc;
      },
      [] as ChangeParameter[]
    );

    const fixedIncomeChanges: ChangeParameter[] = Object.keys(
      fixedIncomeParams
    ).reduce((acc, key) => {
      const currentParams = fixedIncomeParams[key as keyof FixedIncomeParams];
      const previousParams =
        previousFixedIncomeParams[key as keyof FixedIncomeParams];

      if (Array.isArray(currentParams) && Array.isArray(previousParams)) {
        currentParams.forEach((currentParam, index) => {
          const previousParam = previousParams[index];

          if (currentParam.value !== previousParam.value) {
            acc.push({
              value: `Year ${currentParam.year} ${key === "quarterly" ? "3M" : "10Y"}`,
              previousValue: Number(previousParam.value).toFixed(2).toString(),
              updatedValue: Number(currentParam.value).toFixed(2).toString(),
            });
          }
        });
      }

      return acc;
    }, [] as ChangeParameter[]);

    const changes = [...equityChanges, ...fixedIncomeChanges];

    setChangeHistory((prevHistory) => {
      const key = `${referenceDate}+${region}`;
      const existingChanges = prevHistory[key] || [];
      return {
        ...prevHistory,
        [key]: [...existingChanges, ...changes],
      };
    });
  };

  const handleFixedIncomeParamChange = (
    term: "quarterly" | "yearly",
    index: number,
    val: number
  ) => {
    setFixedIncomeParams((prev) => {
      const updatedTerm = prev[term].map((entry, i) =>
        i === index ? { ...entry, value: parseFloat(val.toFixed(2)) } : entry
      );
      const updated = { ...prev, [term]: updatedTerm };
      fixedIncomeCacheRef.current.set(region, updated);
      console.log(
        "Updated fi param for region",
        region,
        term,
        index,
        parseFloat(val.toFixed(2))
      );
      return updated;
    });
  };

  // handleReset => re-fetch defaults => calc
  const handleReset = useCallback(async () => {
    try {
      console.log("Resetting parameters");
      setChangeHistory({});
      setEquityTableData([]);
      setFixedIncomeTableData([]);

      // Reset asset and currency selections to include all available options
      setSelectedAssets(availableAssets);
      setSelectedCurrencies(availableCurrencies);

      await fetchAllDefaultsForDate(selectedDate);
      await calculateAllTables();

      setRegion(DEFAULT_REGION);
      setTermView("3M Interest Rate");

      const eq = defaultEquityCacheRef.current.get(DEFAULT_REGION);
      const fi = defaultFixedIncomeCacheRef.current.get(DEFAULT_REGION);

      if (eq) {
        setEquityParams(eq);
      } else {
        console.warn(
          `No default equity parameters found for region: ${DEFAULT_REGION}`
        );
      }

      if (fi) {
        setFixedIncomeParams(fi);
      } else {
        console.warn(
          `No default fixed income parameters found for region: ${DEFAULT_REGION}`
        );
      }

      console.log("Reset done, loaded defaults + recalculated tables");
    } catch (error) {
      console.error("Error resetting parameters:", error);
    }
  }, [
    selectedDate,
    fetchAllDefaultsForDate,
    calculateAllTables,
    availableAssets,
    availableCurrencies,
  ]);

  // Update handleApply to include the filtering before setting the table data
  const handleApply = async () => {
    try {
      console.log("Apply: recalc all tables with user-changed data");

      // First calculate all tables
      await calculateAllTables();

      // Filter the fixed income data based on selected assets and currencies
      const filteredFixedIncomeData = originalFixedIncomeTableData.filter(
        (row) => {
          const assetWithCurrency = `${String(row.currency)} ${String(row.asset)}`;
          return (
            selectedAssets.includes(assetWithCurrency) &&
            selectedCurrencies.includes(String(row.currency))
          );
        }
      );

      // Set the filtered data to the table
      setFixedIncomeTableData(filteredFixedIncomeData);

      // Update change history
      REGIONS_LIST.forEach((reg) => {
        handleHistoryChange(
          selectedDate,
          reg,
          equityCacheRef.current.get(reg),
          previousEquityCacheRef.current.get(reg),
          fixedIncomeCacheRef.current.get(reg),
          previousFixedIncomeCacheRef.current.get(reg)
        );
        previousEquityCacheRef.current.set(
          reg,
          equityCacheRef.current.get(reg) as EquityParams
        );
        previousFixedIncomeCacheRef.current.set(
          reg,
          fixedIncomeCacheRef.current.get(reg) as FixedIncomeParams
        );
      });

      console.log("Apply done");
    } catch (error) {
      console.error("Error applying parameters:", error);
    }
  };

  if (!isAuthorized) {
    return null;
  }

  return (
    <div>
      {/* Top Title Row */}
      <div className="flex justify-between items-center mb-4">
        <div className="w-full space-y-4">
          <Typography variant="h1" className="text-nowrap">
            Scenario Explorer
          </Typography>
          <Typography variant="h2" className="text-nowrap">
            Calculate scenarios by changing macroeconomic parameters for
            equities and fixed income assets.
          </Typography>
        </div>
        <div className="flex gap-2.5">
          <ExportData
            endpoint="/api/equity-parameters"
            params={{
              reference_date: selectedDate,
              region: region,
            }}
            baseFilename={
              activeTab === "Core Equity View"
                ? "custom-scenario-core-equity"
                : "custom-scenario-risk-return"
            }
            referenceDates={[selectedDate]}
            needsReturnType={false}
          />
          <CustomButton
            buttonStyle="blueSolid"
            onClick={() => setIsChangeHistoryOpened(true)}
          >
            Change History
          </CustomButton>
        </div>
      </div>

      {/* Reference Date + 'Specify Assets' */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <Box sx={{ display: "flex", flexDirection: "column" }}>
          <CustomDropdown
            options={referenceDates}
            value={selectedDate}
            onChange={handleReferenceDateChange}
            label="Reference Date"
            designVariant={DesignVariant.BlackBig}
            sx={{
              width: "220px",
              backgroundColor: "white",
            }}
            defaultValue="Select Date"
            iconComponent={CalendarIconForSelect}
          />
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column" }}>
          <Typography variant="h2" sx={{ marginBottom: "3px" }}>
            Custom Asset Universe
          </Typography>
          <CustomAssetUniverse
            assetsColumn={availableAssets}
            currenciesColumn={availableCurrencies}
            initialSelectedAssets={selectedAssets}
            initialSelectedCurrencies={selectedCurrencies}
            onApplyFilter={handleAssetFilterApply}
            shortTitleGray={true}
          />
        </Box>
      </Box>

      {/* Region Dropdown */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          marginTop: "4px",
          marginBottom: "11px",
        }}
      >
        <CustomDropdown
          options={REGIONS_LIST}
          defaultValue="Select Region"
          value={region}
          onChange={handleRegionChange}
          label={
            <Box display="flex" alignItems="center" gap="6px">
              <Typography variant="h2" sx={{ margin: 0 }}>
                Region
              </Typography>
              <ClickAwayListener onClickAway={handleTooltipClose}>
                <BlueTooltip
                  title="Specify the macroeconomic parameters for each economy. Your changes will be saved automatically."
                  arrow
                  placement="bottom"
                  open={openTooltip}
                  onClose={handleTooltipClose}
                  slotProps={{
                    popper: {
                      modifiers: [
                        {
                          name: "offset",
                          options: {
                            offset: [0, -14],
                          },
                        },
                      ],
                    },
                  }}
                  disableFocusListener
                  disableHoverListener
                  disableTouchListener
                >
                  <Box
                    onClick={handleTooltipOpen}
                    sx={{
                      cursor: "pointer",
                      marginTop: "12px",
                      marginLeft: "-6px",
                    }}
                  >
                    <Icon name="informationPoint" size={26} />
                  </Box>
                </BlueTooltip>
              </ClickAwayListener>
            </Box>
          }
          designVariant={DesignVariant.BlackBig}
          sx={{ width: "200px", backgroundColor: "white" }}
        />
      </Box>

      {/* Two columns: Equity + Fixed Income Parameters */}
      <div className="grid grid-cols-2 gap-8 mb-8 mt-4">
        <EquityParameters
          values={equityParams}
          onChange={handleEquityParamChange}
        />
        <FixedIncomeParameters
          quarterly={fixedIncomeParams.quarterly}
          yearly={fixedIncomeParams.yearly}
          defaultQuarterly={
            defaultFixedIncomeCacheRef.current.get(region)?.quarterly
          }
          defaultYearly={defaultFixedIncomeCacheRef.current.get(region)?.yearly}
          termView={termView}
          onTermViewChange={setTermView}
          onChange={handleFixedIncomeParamChange}
        />
      </div>

      {/* Bottom Buttons: Reset + Apply */}
      <div
        className="flex justify-end gap-4 mb-8"
        style={{ marginTop: "16px" }}
      >
        <CustomButton
          type="reset"
          buttonStyle="blueSolid"
          onClick={handleReset}
          sx={{
            paddingTop: "6px",
            paddingBottom: "6px",
            paddingLeft: "29px",
            paddingRight: "29px",
          }}
        >
          Reset
        </CustomButton>
        <CustomButton
          buttonStyle="blueSolid"
          onClick={handleApply}
          sx={{
            paddingTop: "6px",
            paddingBottom: "6px",
            paddingLeft: "29px",
            paddingRight: "29px",
          }}
        >
          Apply
        </CustomButton>
      </div>

      {/* Tabs */}
      <Tabs onTabChange={handleTabChange}>
        <Tab label="Core Equity View">
          <ReturnTable rows={equityTableData} columns={equityColumns} />
        </Tab>
        <Tab label="Risk Return View">
          <ReturnTable
            rows={fixedIncomeTableData}
            columns={fixedIncomeColumns}
          />
        </Tab>
      </Tabs>

      {/* Change History Modal */}
      <ChangeHistoryModal
        isOpen={isChangeHistoryOpened}
        onClose={() => setIsChangeHistoryOpened(false)}
        rows={Object.entries(changeHistory).flatMap(([key, changes]) =>
          changes.map((change) => ({
            referenceDate: key.split("+")[0],
            market: key.split("+")[1],
            value: change.value,
            previousValue: change.previousValue,
            updatedValue: change.updatedValue,
          }))
        )}
        columns={changeHistoryColumns}
      />
    </div>
  );
};

export default ScenarioExplorer;
