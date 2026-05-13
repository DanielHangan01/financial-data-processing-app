"use client";
import React, { useCallback, useEffect, useState } from "react";
import { DataInsights } from "@/components/DataInsights";
import "../../styles/globals.css";
import { Tab, Tabs } from "@/components/Tabs";
import Selectionbar from "@/components/SelectionBar";
import { Column, formatPercentage, ReturnTable, Row } from "@/components/Table";
import {
  fetchNonCoreEquityTable,
  fetchNonCoreEquityValueEvolution,
} from "@/utils/api";
import { colorMap } from "@/components/ColorMap";
import theme from "@/styles/theme";
import { CustomChip } from "@/components/Chip";
import { ExportData } from "@/components/ExportData";
import { StackedBarPlot } from "@/components/StackedBarPlot";
import { colors } from "@/styles/colors";
import TimeEvolutionChart from "@/components/TimeEvolutionChart";
import ButtonsLine from "@/components/ButtonsLine";

interface Asset {
  id: number;
  name: string;
  currency: string;
}

interface DataValue {
  asset_id: number;
  decomposition_value: string;
  value: number;
}

interface DataEntry {
  name: string;
  values: DataValue[];
}

interface EvolutionData {
  assets: Asset[];
  data: DataEntry[];
}

// Unchanged columns
const baseColumns: Column[] = [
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
];

// Columns that will change when multiple dates are selected
const defaultColumns: Column[] = [
  {
    key: "risk_free_rate",
    label: "Risk Free Rate",
    format: formatPercentage,
  },
  {
    key: "beta",
    label: "Beta",
    format: formatPercentage,
  },
  {
    key: "risk_premium",
    label: "Risk Premium",
    format: formatPercentage,
  },
  {
    key: "expected_return",
    label: "Expected Return",
    format: formatPercentage,
  },
];

// Default columns when one reference date is selected
const allColumns: Column[] = [...baseColumns, ...defaultColumns];

const NonCoreEquityPage = ({ children }: { children: React.ReactNode }) => {
  const legendItems = [
    {
      color: colors.darkBlue[700],
      label: "Risk Free Rate",
      key: "risk_free_rate",
    },
    { color: colors.blue1[700], label: "Beta", key: "beta" },
    { color: colors.blue3[700], label: "Risk Premium", key: "risk_premium" },
    {
      color: colors.darkgreen[700],
      label: "Expected Return",
      key: "expected_return",
    },
  ];
  const [rows, setRows] = useState<Row[]>([]);
  const [originalRows, setOriginalRows] = useState<Row[]>([]);
  const [referenceDates, setReferenceDates] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [timeHorizon, setTimeHorizon] = useState<number>(10);
  const [originalColumns, setOriginalColumns] = useState<Column[]>(allColumns);
  const [isYearly, setIsYearly] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>("Table View");
  const [assetsColumn, setAssets] = useState<string[]>([]);
  const [currenciesColumn, setCurrencies] = useState<string[]>([]);
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);
  const [evolutionViewAssets, setEvolutionViewAssets] = useState<string[]>([]);
  const [isInitialEvolutionLoad, setIsInitialEvolutionLoad] = useState(true);
  const [regularViewAssets, setRegularViewAssets] = useState<string[]>([]);
  const [regularViewCurrencies, setRegularViewCurrencies] = useState<string[]>(
    []
  );
  const [valueEvolutionData, setValueEvolutionData] = useState<EvolutionData[]>(
    [
      {
        assets: [],
        data: [],
      },
    ]
  );
  const [selectedButtons, setSelectedButtons] = useState<string[]>([]);

  const handleSelectionChange = useCallback((selected: string[]) => {
    setSelectedButtons(
      selected.map((name) => {
        switch (name) {
          case "Risk Free Rate":
            return "risk-free-rate";
          case "Beta":
            return "beta";
          case "Risk Premium":
            return "risk-premium";
          case "Expected Return":
            return "expected-return";
          default:
            return "";
        }
      })
    );
  }, []);

  const handleTabChange = (tabName: string) => {
    setActiveTab(tabName);

    if (tabName === "Value Evolution View") {
      if (isInitialEvolutionLoad) {
        // On first switch to evolution view, select first 3 assets
        const initialAssets = assetsColumn.slice(0, 3);
        setEvolutionViewAssets(initialAssets);
        setSelectedAssets(initialAssets);
        setIsInitialEvolutionLoad(false);
      } else {
        // On subsequent switches to evolution view, restore evolution view selections
        setSelectedAssets(evolutionViewAssets);
        setSelectedCurrencies([]); // Reset currencies for evolution view
      }
    } else {
      // When switching to other views, restore their selections
      setSelectedAssets(regularViewAssets);
      setSelectedCurrencies(regularViewCurrencies);
    }
  };

  const mergeData = (data: Row[][], dates: string[]): Row[] => {
    const mergedData: Row[] = [];
    const mergedMap = new Map<string, Row>();
    let counter = 0;

    dates.forEach((date) => {
      data[counter].forEach((row) => {
        const key = `${row.asset}_${row.currency}`;
        if (!mergedMap.has(key)) {
          mergedMap.set(key, { ...row });
        }
        const mergedRow = mergedMap.get(key);
        if (mergedRow) {
          mergedRow[`risk_free_rate_${date}`] = row.risk_free_rate;
          mergedRow[`beta_${date}`] = row.beta;
          mergedRow[`risk_premium_${date}`] = row.risk_premium;
          mergedRow[`expected_return_${date}`] = row.expected_return;
        }
      });
      counter++;
    });

    // Calculate deltas if exactly two dates are selected
    if (dates.length === 2) {
      const [earlierDate, latestDate] = dates.sort();
      mergedMap.forEach((mergedRow) => {
        mergedRow[`risk_free_rate_delta`] =
          ((mergedRow[`risk_free_rate_${latestDate}`] as number) || 0) -
          ((mergedRow[`risk_free_rate_${earlierDate}`] as number) || 0);
        mergedRow[`beta_delta`] =
          ((mergedRow[`beta_${latestDate}`] as number) || 0) -
          ((mergedRow[`beta_${earlierDate}`] as number) || 0);
        mergedRow[`risk_premium_delta`] =
          ((mergedRow[`risk_premium_${latestDate}`] as number) || 0) -
          ((mergedRow[`risk_premium_${earlierDate}`] as number) || 0);
        mergedRow[`expected_return_delta`] =
          ((mergedRow[`expected_return_${latestDate}`] as number) || 0) -
          ((mergedRow[`expected_return_${earlierDate}`] as number) || 0);
      });
    }

    mergedMap.forEach((value) => mergedData.push(value));
    return mergedData;
  };

  const handleReferenceDatesChange = (dates: string[]) => {
    const newColumns: Column[] = [...baseColumns]; // Start with base columns (Asset, Currency)

    if (dates.length === 2) {
      const baseNames = [
        { key: "risk_free_rate", label: "Risk Free Rate" },
        { key: "beta", label: "Beta" },
        { key: "risk_premium", label: "Risk Premium" },
        { key: "expected_return", label: "Expected Return" },
      ];

      // Generate columns with interleaved deltas
      baseNames.forEach((base) => {
        // Add columns for the two reference dates
        dates.forEach((date) => {
          newColumns.push({
            key: `${base.key}_${date}`,
            label: `${base.label} ${trimDate(date)}`,
            format: formatPercentage,
          });
        });

        // Add delta column right after the value columns
        newColumns.push({
          key: `${base.key}_delta`,
          label: `Δ ${base.label}`,
          format: (value: string | number) => {
            if (typeof value === "number") {
              return `${value > 0 ? "+" : ""}${(value * 100).toFixed(2)}%`;
            }
            return "-"; // Fallback for invalid or undefined values
          },
        });
      });
    } else if (dates.length > 2) {
      const dateColumns = generateColumns(dates);
      newColumns.push(...dateColumns);
    } else {
      newColumns.push(...defaultColumns);
    }

    setOriginalColumns(newColumns);
    setReferenceDates(dates);

    const event = new CustomEvent("referenceDatesChange", {
      detail: dates,
    });
    window.dispatchEvent(event);
  };

  // Remove the day in the date (leaves only YYYY-MM)
  const trimDate = (date: string) => {
    const parts = date.split("-");
    return `${parts[0]}-${parts[1]}`;
  };

  // Generate columns for multiple dates
  const generateColumns = (dates: string[]): Column[] => {
    const baseNames = [
      { key: "risk_free_rate", label: "Risk Free Rate" },
      { key: "beta", label: "Beta" },
      { key: "risk_premium", label: "Risk Premium" },
      { key: "expected_return", label: "Expected Return" },
    ];

    return baseNames.flatMap((base) =>
      // Add columns for the two reference dates
      dates.map((date) => ({
        key: `${base.key}_${date}`,
        label: `${base.label} ${trimDate(date)}`,
        format: formatPercentage,
      }))
    );
  };

  const handleApplyFilter = (
    newSelectedAssets: string[],
    newSelectedCurrencies: string[]
  ) => {
    if (activeTab === "Value Evolution View") {
      // Update evolution view specific states
      if (isInitialEvolutionLoad && newSelectedAssets.length === 0) {
        const initialAssets = assetsColumn.slice(0, 3);
        setEvolutionViewAssets(initialAssets);
        setSelectedAssets(initialAssets);
      } else {
        setEvolutionViewAssets(newSelectedAssets);
        setSelectedAssets(newSelectedAssets);
      }
    } else {
      // Update regular view states
      setRegularViewAssets(newSelectedAssets);
      setRegularViewCurrencies(newSelectedCurrencies);
      setSelectedAssets(newSelectedAssets);
      setSelectedCurrencies(newSelectedCurrencies);
    }

    let filteredData = originalRows;

    // Filter by assets if any selected
    if (newSelectedAssets.length > 0) {
      filteredData = filteredData.filter((row) =>
        newSelectedAssets.includes(String(`${row.currency} ${row.asset}`))
      );
    }

    // Filter by currencies if any selected (only for regular views)
    if (
      activeTab !== "Value Evolution View" &&
      newSelectedCurrencies.length > 0
    ) {
      filteredData = filteredData.filter((row) =>
        newSelectedCurrencies.includes(String(row.currency))
      );
    }

    setRows(filteredData);
  };

  useEffect(() => {
    if (!referenceDates) return;
    const fetchData = async () => {
      try {
        setError(null);

        const allData = await Promise.all(
          referenceDates.map((date) =>
            fetchNonCoreEquityTable(date, timeHorizon)
          )
        );
        const finalData = mergeData(allData, referenceDates);
        setOriginalRows(finalData);

        let filteredData = finalData;

        // Apply different filtering logic based on active tab
        if (activeTab === "Value Evolution View") {
          if (evolutionViewAssets.length > 0) {
            filteredData = filteredData.filter((row) =>
              evolutionViewAssets.includes(
                String(`${row.currency} ${row.asset}`)
              )
            );
          }
        } else {
          if (regularViewAssets.length > 0) {
            filteredData = filteredData.filter((row) =>
              regularViewAssets.includes(String(`${row.currency} ${row.asset}`))
            );
          }
          if (regularViewCurrencies.length > 0) {
            filteredData = filteredData.filter((row) =>
              regularViewCurrencies.includes(String(row.currency))
            );
          }
        }

        setRows(filteredData);

        if (activeTab === "Value Evolution View") {
          const evolutionData = (await Promise.all(
            referenceDates.map((date) => fetchNonCoreEquityValueEvolution(date))
          )) as unknown as EvolutionData[];

          // Filter evolution data based on selected assets
          const filteredEvolutionData = evolutionData.map((data) => ({
            ...data,
            assets: data.assets.filter((asset) =>
              evolutionViewAssets.includes(
                String(`${asset.currency} ${asset.name}`)
              )
            ),
          }));

          setValueEvolutionData(filteredEvolutionData);
        }

        // Extract assets and currencies
        const assetList = Array.from(
          new Set(
            finalData.map((row) => String(`${row.currency} ${row.asset}`))
          )
        );
        const currencyList = Array.from(
          new Set(finalData.map((row) => String(row.currency)))
        );
        setAssets(assetList);
        setCurrencies(currencyList);
      } catch (err) {
        console.error("Error fetching fixed income table:", err);
        setError("Failed to load fixed income data. Please try again later.");
      }
    };

    fetchData();
  }, [
    referenceDates,
    timeHorizon,
    selectedAssets,
    selectedCurrencies,
    activeTab,
    evolutionViewAssets,
    regularViewAssets,
    regularViewCurrencies,
  ]);

  return (
    <div className="h-screen pb-10">
      <div className="flex justify-end">
        <main className="w-full">{children}</main>
        {activeTab !== "Chart View" && (
          <ExportData
            endpoint={
              activeTab === "Table View"
                ? "/api/non-core-equity-return"
                : "/api/non-core-equity-value-evolution"
            }
            params={{
              reference_date: referenceDates[0] || "",
              time_horizon: timeHorizon.toString(),
            }}
            baseFilename={
              activeTab === "Table View"
                ? "non-core-equity-equity-return"
                : "non-core-equity-value-evolution"
            }
            referenceDates={referenceDates}
          />
        )}
      </div>

      <Tabs onTabChange={handleTabChange}>
        <Tab label="Table View">
          <div className="flex justify-between items-center mb-4">
            <Selectionbar
              onSelectionChange={handleSelectionChange}
              single={false}
              hideRiskMetricButton={true}
              hideCustomAssetButton={false}
              onTimeHorizonChange={setTimeHorizon}
              assetsColumn={assetsColumn}
              currenciesColumn={currenciesColumn}
              initialSelectedAssets={selectedAssets}
              initialSelectedCurrencies={selectedCurrencies}
              onDatesChange={handleReferenceDatesChange}
              preSelectedReferenceDates={referenceDates}
              onApplyFilter={handleApplyFilter}
              pageName="non-core-equity"
              initialTimeHorizon={timeHorizon ? timeHorizon : 10}
              onIsYearlyChange={setIsYearly}
              initialIsYearly={isYearly ? isYearly : true}
            />
          </div>

          <DataInsights />

          {error ? (
            <p style={{ color: "red" }}>{error}</p> // Display error message
          ) : (
            <ReturnTable rows={rows} columns={originalColumns} /> // Display the table
          )}
        </Tab>

        <Tab label="Chart View">
          <div className="flex justify-between items-center mb-4">
            <Selectionbar
              onSelectionChange={handleSelectionChange}
              single={false}
              hideRiskMetricButton={true}
              hideCustomAssetButton={false}
              onTimeHorizonChange={setTimeHorizon}
              assetsColumn={assetsColumn}
              currenciesColumn={currenciesColumn}
              initialSelectedAssets={selectedAssets}
              initialSelectedCurrencies={selectedCurrencies}
              onDatesChange={handleReferenceDatesChange}
              preSelectedReferenceDates={referenceDates}
              onApplyFilter={handleApplyFilter}
              pageName="non-core-equity"
              initialTimeHorizon={timeHorizon ? timeHorizon : 10}
              onIsYearlyChange={setIsYearly}
              initialIsYearly={isYearly ? isYearly : true}
            />
          </div>

          <DataInsights />

          <StackedBarPlot
            data={rows}
            legendItems={legendItems}
            referenceDates={referenceDates}
          />
        </Tab>

        <Tab label="Value Evolution View">
          <div className="flex justify-between items-center mb-4">
            <Selectionbar
              single={false}
              hideRiskMetricButton={true}
              hideCustomAssetButton={false}
              onTimeHorizonChange={setTimeHorizon}
              assetsColumn={assetsColumn}
              currenciesColumn={currenciesColumn}
              initialSelectedAssets={selectedAssets}
              initialSelectedCurrencies={selectedCurrencies}
              onDatesChange={handleReferenceDatesChange}
              onApplyFilter={handleApplyFilter}
              pageName="non-core-equity"
            />
          </div>

          <DataInsights />

          <div className="pl-1">
            {/* Filtering buttons */}
            <ButtonsLine
              description="Decomposition"
              buttons={[
                {
                  name: "Risk Free Rate",
                  defaultSelected: true,
                },
                {
                  name: "Beta",
                  defaultSelected: true,
                },
                {
                  name: "Risk Premium",
                  defaultSelected: true,
                },
                {
                  name: "Expected Return",
                },
              ]}
              mode="multiple"
              onSelectionChange={handleSelectionChange}
            />
          </div>

          <TimeEvolutionChart
            evolutionData={valueEvolutionData}
            selectedButtons={selectedButtons}
          />
        </Tab>
      </Tabs>
    </div>
  );
};

export default NonCoreEquityPage;
