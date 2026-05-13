"use client";
import React, { useCallback, useEffect, useState } from "react";
import { DataInsights } from "@/components/DataInsights";
import "@/styles/globals.css";
import { Tab, Tabs } from "@/components/Tabs";
import { Column, formatPercentage, ReturnTable, Row } from "@/components/Table";
import { StackedBarPlot } from "@/components/StackedBarPlot";
import theme from "@/styles/theme";
import { CustomChip } from "@/components/Chip";
import { colorMap } from "@/components/ColorMap";
import Selectionbar from "@/components/SelectionBar";
import { fetchFixedIncome, fetchFixedIncomeValueEvolution } from "@/utils/api";
import { ExportData } from "@/components/ExportData";
import { colors } from "@/styles/colors";
import TimeEvolutionChart from "@/components/TimeEvolutionChart";
import ButtonsLine from "@/components/ButtonsLine";

// Evolution data types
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
    key: "carry",
    label: "Carry",
    format: formatPercentage,
  },
  {
    key: "rolldown",
    label: "Rolldown",
    format: formatPercentage,
  },
  {
    key: "curve_change",
    label: "Curve Change",
    format: formatPercentage,
  },
  {
    key: "expected_loss",
    label: "Expected Loss",
    format: formatPercentage,
  },
  {
    key: "fx_return",
    label: "FX Return",
    format: formatPercentage,
  },
  {
    key: "total_return",
    label: "Total Return",
    format: formatPercentage,
  },
];

// Default columns when one reference date is selected
const allColumns: Column[] = [...baseColumns, ...defaultColumns];

const FixedIncomeAssetsPage = ({ children }: { children: React.ReactNode }) => {
  const legendItems = [
    { color: colors.darkBlue[700], label: "FX Return" },
    { color: colors.blue1[700], label: "Carry" },
    { color: colors.blue3[700], label: "Rolldown" },
    { color: colors.darkgreen[700], label: "Expected Loss" },
    { color: colors.brightGreen[700], label: "Curve Change" },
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
  const [selectedButtons, setSelectedButtons] = useState<string[]>([
    "FX Return",
    "Carry",
    "Rolldown",
  ]);

  const handleSelectionChange = useCallback((selected: string[]) => {
    setSelectedButtons(
      selected.map((name) => {
        switch (name) {
          case "FX Return":
            return "fx-return";
          case "Carry":
            return "carry";
          case "Rolldown":
            return "rolldown";
          case "Expected Loss":
            return "expected-loss";
          case "Curve Change":
            return "curve-change";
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
          mergedRow[`carry_${date}`] = row.carry;
          mergedRow[`rolldown_${date}`] = row.rolldown;
          mergedRow[`curve_change_${date}`] = row.curve_change;
          mergedRow[`expected_loss_${date}`] = row.expected_loss;
          mergedRow[`fx_return_${date}`] = row.fx_return;
          mergedRow[`total_return_${date}`] = row.total_return;
        }
      });
      counter++;
    });

    // Calculate deltas if exactly two dates are selected
    if (dates.length === 2) {
      const [earlierDate, latestDate] = dates.sort();
      mergedMap.forEach((mergedRow) => {
        mergedRow[`carry_delta`] =
          ((mergedRow[`carry_${latestDate}`] as number) || 0) -
          ((mergedRow[`carry_${earlierDate}`] as number) || 0);
        mergedRow[`rolldown_delta`] =
          ((mergedRow[`rolldown_${latestDate}`] as number) || 0) -
          ((mergedRow[`rolldown_${earlierDate}`] as number) || 0);
        mergedRow[`curve_change_delta`] =
          ((mergedRow[`curve_change_${latestDate}`] as number) || 0) -
          ((mergedRow[`curve_change_${earlierDate}`] as number) || 0);
        mergedRow[`expected_loss_delta`] =
          ((mergedRow[`expected_loss_${latestDate}`] as number) || 0) -
          ((mergedRow[`expected_loss_${earlierDate}`] as number) || 0);
        mergedRow[`fx_return_delta`] =
          ((mergedRow[`fx_return_${latestDate}`] as number) || 0) -
          ((mergedRow[`fx_return_${earlierDate}`] as number) || 0);
        mergedRow[`total_return_delta`] =
          ((mergedRow[`total_return_${latestDate}`] as number) || 0) -
          ((mergedRow[`total_return_${earlierDate}`] as number) || 0);
      });
    }

    mergedMap.forEach((value) => mergedData.push(value));
    return mergedData;
  };

  const handleReferenceDatesChange = (dates: string[]) => {
    const newColumns: Column[] = [...baseColumns]; // Start with base columns (Asset, Currency)

    if (dates.length === 2) {
      const baseNames = [
        { key: "carry", label: "Carry" },
        { key: "rolldown", label: "Rolldown" },
        { key: "curve_change", label: "Curve Change" },
        { key: "expected_loss", label: "Expected Loss" },
        { key: "fx_return", label: "FX Return" },
        { key: "total_return", label: "Total Return" },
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
      { key: "carry", label: "Carry" },
      { key: "rolldown", label: "Rolldown" },
      { key: "curve_change", label: "Curve Change" },
      { key: "expected_loss", label: "Expected Loss" },
      { key: "fx_return", label: "FX Return" },
      { key: "total_return", label: "Total Return" },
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
          referenceDates.map((date) => fetchFixedIncome(date, timeHorizon))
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
            referenceDates.map((date) => fetchFixedIncomeValueEvolution(date))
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
        <main className=" w-full">{children}</main>
        {activeTab !== "Chart View" && (
          <ExportData
            endpoint={
              activeTab === "Table View"
                ? "/api/fixed-income-return"
                : "/api/fixed-income-value-evolution"
            }
            params={{
              reference_date: referenceDates[0] || "",
              time_horizon: timeHorizon.toString(),
            }}
            baseFilename={
              activeTab === "Table View"
                ? "fixed-income-equity-return"
                : "fixed-income-value-evolution"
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
              onTimeHorizonChange={setTimeHorizon}
              assetsColumn={assetsColumn}
              currenciesColumn={currenciesColumn}
              initialSelectedAssets={selectedAssets}
              initialSelectedCurrencies={selectedCurrencies}
              onDatesChange={handleReferenceDatesChange}
              preSelectedReferenceDates={referenceDates}
              onApplyFilter={handleApplyFilter}
              pageName="fixed-income"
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
              single={false}
              hideRiskMetricButton={true}
              onTimeHorizonChange={setTimeHorizon}
              assetsColumn={assetsColumn}
              currenciesColumn={currenciesColumn}
              initialSelectedAssets={selectedAssets}
              initialSelectedCurrencies={selectedCurrencies}
              onDatesChange={handleReferenceDatesChange}
              preSelectedReferenceDates={referenceDates}
              onApplyFilter={handleApplyFilter}
              pageName="fixed-income"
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
              onSelectionChange={handleSelectionChange}
              single={false}
              hideRiskMetricButton={true}
              onTimeHorizonChange={setTimeHorizon}
              assetsColumn={assetsColumn}
              currenciesColumn={currenciesColumn}
              initialSelectedAssets={selectedAssets}
              initialSelectedCurrencies={selectedCurrencies}
              onDatesChange={handleReferenceDatesChange}
              preSelectedReferenceDates={referenceDates}
              onApplyFilter={handleApplyFilter}
              pageName="fixed-income"
            />
          </div>

          <DataInsights />

          <div className="pl-1">
            {/* Filtering buttons */}
            <ButtonsLine
              description="Decomposition"
              buttons={[
                {
                  name: "FX Return",
                  defaultSelected: true,
                },
                {
                  name: "Carry",
                  defaultSelected: true,
                },
                {
                  name: "Rolldown",
                  defaultSelected: true,
                },
                {
                  name: "Expected Loss",
                },
                {
                  name: "Curve Change",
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

export default FixedIncomeAssetsPage;
