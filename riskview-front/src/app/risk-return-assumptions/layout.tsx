"use client";
import React, { useCallback, useEffect, useState } from "react";
import { DataInsights } from "@/components/DataInsights";
import "@/styles/globals.css";
import { Tab, Tabs } from "@/components/Tabs";
import Selectionbar from "@/components/SelectionBar";
import { Legend } from "@/components/Legend";
import { Column, formatPercentage, ReturnTable, Row } from "@/components/Table";
import ScatterPlot from "@/components/ScatterPlot";
import { fetchRiskReturnTable } from "@/utils/api";
import theme from "@/styles/theme";
import { CustomChip } from "@/components/Chip";
import { colorMap, colorMapString } from "@/components/ColorMap";
import { ExportData } from "@/components/ExportData";
import ButtonsLine from "@/components/ButtonsLine";

// Unselectetable columns
const defaultColumns: Column[] = [
  {
    key: "asset_class",
    label: "Asset Class",
    format: (value: string | number) => {
      const assetClass = String(value)[0]
        .toUpperCase()
        .concat(String(value).slice(1).toLowerCase());
      const color = colorMap[assetClass] || theme.palette.grey;
      return <CustomChip customcolor={color} label={assetClass} />;
    },
  },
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
  {
    key: "mean_return",
    label: "Mean Return",
    format: formatPercentage,
  },
];

// Columns that won't change when multiple dates are selected
const baseColumns: Column[] = [
  {
    key: "asset_class",
    label: "Asset Class",
    format: (value: string | number) => {
      const assetClass = String(value)[0]
        .toUpperCase()
        .concat(String(value).slice(1).toLowerCase());
      const color = colorMap[assetClass] || theme.palette.grey;
      return <CustomChip customcolor={color} label={assetClass} />;
    },
  },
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

// Columns that can be selected using the buttons
const selectableColumns: Column[] = [
  {
    key: "mean_volatility",
    label: "Volatility",
    format: formatPercentage,
  },
  { key: "var_1", label: "VaR (99%)", format: formatPercentage },
  { key: "cvar_1", label: "CVaR (99%)", format: formatPercentage },
  { key: "var_5", label: "VaR (95%)", format: formatPercentage },
  { key: "cvar_5", label: "CVaR (95%)", format: formatPercentage },
];

const allColumns: Column[] = [...defaultColumns, ...selectableColumns];

const RiskReturnAssumptionsPage = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [rows, setRows] = useState<Row[]>([]);
  const [originalRows, setOriginalRows] = useState<Row[]>([]);
  const [referenceDates, setReferenceDates] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [timeHorizon, setTimeHorizon] = useState<number>(10);
  const [selectedColumns, setSelectedColumns] = useState<Column[]>(allColumns);
  const [originalColumns, setOriginalColumns] = useState<Column[]>(allColumns);
  const [isYearly, setIsYearly] = useState<boolean>(true);
  const [scatterData, setScatterData] = useState<
    Array<{
      x: number;
      y: number;
      name: string;
      asset_class: string;
      date: string;
    }>
  >([]);
  const [riskMetric, setRiskMetric] = useState<string>("mean_volatility");
  const [activeTab, setActiveTab] = useState<string>("Table View");
  const [assetsColumn, setAssets] = useState<string[]>([]);
  const [currenciesColumn, setCurrencies] = useState<string[]>([]);
  // New state to track selected filters
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);
  const [selectedRiskMetrics, setSelectedRiskMetrics] = useState<string[]>([
    "Volatility",
    "VaR (99%)",
    "CVaR (99%)",
    "VaR (95%)",
    "CVaR (95%)",
  ]);

  const getRiskMetricLabel = (key: string) => {
    return selectableColumns.find((col) => col.key === key)?.label || key;
  };

  const handleSelectionChange = useCallback(
    (selected: string[]) => {
      setSelectedRiskMetrics(selected);

      const filteredColumns = [
        ...baseColumns,
        ...originalColumns.filter((column) =>
          column.label.includes("Mean Return")
        ),
        ...originalColumns.filter((column) =>
          selected.some((element) => {
            if (!(element.startsWith("VaR") && column.label.includes("CVaR"))) {
              return column.label.includes(element);
            } else {
              return false;
            }
          })
        ),
      ];

      setSelectedColumns(filteredColumns);

      if (activeTab === "Risk Return Plot") {
        const selectedColumn = selectableColumns.find(
          (col) => col.label === selected[0]
        );
        if (selectedColumn) {
          setRiskMetric(selectedColumn.key);
        }
      }
    },
    [activeTab, originalColumns]
  );

  useEffect(() => {
    handleSelectionChange(selectedRiskMetrics);
  }, [handleSelectionChange, originalColumns, selectedRiskMetrics]);

  useEffect(() => {
    if (activeTab === "Risk Return Plot") {
      handleSelectionChange(["Volatility"]);
    }
  }, [activeTab, handleSelectionChange]);

  const handleTabChange = (tabName: string) => {
    setActiveTab(tabName);
    if (tabName === "Table View") {
      setSelectedRiskMetrics([
        "Volatility",
        "VaR (99%)",
        "CVaR (99%)",
        "VaR (95%)",
        "CVaR (95%)",
      ]);
    }
    if (tabName === "Risk Return Plot") {
      setRiskMetric("mean_volatility");
      setSelectedRiskMetrics(["Volatility"]);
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
          mergedRow[`mean_return_${date}`] = row.mean_return;
          mergedRow[`mean_volatility_${date}`] = row.mean_volatility;
          mergedRow[`var_1_${date}`] = row.var_1;
          mergedRow[`cvar_1_${date}`] = row.cvar_1;
          mergedRow[`var_5_${date}`] = row.var_5;
          mergedRow[`cvar_5_${date}`] = row.cvar_5;
        }
      });
      counter++;
    });

    // Add delta calculation if exactly two dates are selected
    if (dates.length === 2) {
      const [earlierDate, latestDate] = dates.sort();
      mergedMap.forEach((mergedRow) => {
        mergedRow[`mean_return_delta`] =
          ((mergedRow[`mean_return_${latestDate}`] as number) || 0) -
          ((mergedRow[`mean_return_${earlierDate}`] as number) || 0);

        mergedRow[`mean_volatility_delta`] =
          ((mergedRow[`mean_volatility_${latestDate}`] as number) || 0) -
          ((mergedRow[`mean_volatility_${earlierDate}`] as number) || 0);

        mergedRow[`var_1_delta`] =
          ((mergedRow[`var_1_${latestDate}`] as number) || 0) -
          ((mergedRow[`var_1_${earlierDate}`] as number) || 0);

        mergedRow[`cvar_1_delta`] =
          ((mergedRow[`cvar_1_${latestDate}`] as number) || 0) -
          ((mergedRow[`cvar_1_${earlierDate}`] as number) || 0);

        mergedRow[`var_5_delta`] =
          ((mergedRow[`var_5_${latestDate}`] as number) || 0) -
          ((mergedRow[`var_5_${earlierDate}`] as number) || 0);

        mergedRow[`cvar_5_delta`] =
          ((mergedRow[`cvar_5_${latestDate}`] as number) || 0) -
          ((mergedRow[`cvar_5_${earlierDate}`] as number) || 0);
      });
    }

    mergedMap.forEach((value) => mergedData.push(value));
    return mergedData;
  };

  const handleReferenceDatesChange = (dates: string[]) => {
    const newColumns: Column[] = [...baseColumns]; // Include base columns (Asset Class, Asset, Currency)

    if (dates.length === 2) {
      const baseNames = [
        { key: "mean_return", label: "Mean Return" },
        { key: "mean_volatility", label: "Volatility" },
        { key: "var_1", label: "VaR (99%)" },
        { key: "cvar_1", label: "CVaR (99%)" },
        { key: "var_5", label: "VaR (95%)" },
        { key: "cvar_5", label: "CVaR (95%)" },
      ];

      // Generate columns with interleaved deltas
      baseNames.forEach((base) => {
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
      const allColumns = [...defaultColumns, ...selectableColumns];
      newColumns.push(...allColumns);
    }

    setOriginalColumns(newColumns);
    setReferenceDates(dates);

    // Dispatch custom event to inform other components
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
      { key: "mean_return", label: "Mean Return" },
      { key: "mean_volatility", label: "Volatility" },
      { key: "var_1", label: "VaR (99%)" },
      { key: "cvar_1", label: "CVaR (99%)" },
      { key: "var_5", label: "VaR (95%)" },
      { key: "cvar_5", label: "CVaR (95%)" },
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

  useEffect(() => {
    if (!referenceDates) return;
    const fetchRiskData = async () => {
      try {
        setError(null);

        const allData = await Promise.all(
          referenceDates.map((date) => fetchRiskReturnTable(date, timeHorizon))
        );
        const finalData = mergeData(allData, referenceDates);
        setOriginalRows(finalData);
        // Preserve existing filters when changing reference date or time horizon
        let filteredData = finalData;
        if (selectedAssets.length > 0) {
          filteredData = filteredData.filter((row) =>
            selectedAssets.includes(String(`${row.currency} ${row.asset}`))
          );
        }
        if (selectedCurrencies.length > 0) {
          filteredData = filteredData.filter((row) =>
            selectedCurrencies.includes(String(row.currency))
          );
        }

        const transformedData =
          referenceDates.length > 1
            ? referenceDates.flatMap((date) =>
                filteredData.map((item) => ({
                  x:
                    Number(
                      item[
                        riskMetric === "mean_volatility"
                          ? "mean_volatility_" + date
                          : riskMetric === "var_1"
                            ? "var_1_" + date
                            : riskMetric === "cvar_1"
                              ? "cvar_1_" + date
                              : riskMetric === "var_5"
                                ? "var_5_" + date
                                : "cvar_5_" + date
                      ]
                    ) * 100,
                  y: Number(item[`mean_return_${date}`]) * 100,
                  name: String(item.asset),
                  asset_class: String(item.asset_class),
                  date: date,
                }))
              )
            : filteredData.map((item) => ({
                x:
                  Number(
                    item[
                      riskMetric === "mean_volatility"
                        ? "mean_volatility"
                        : riskMetric === "var_1"
                          ? "var_1"
                          : riskMetric === "cvar_1"
                            ? "cvar_1"
                            : riskMetric === "var_5"
                              ? "var_5"
                              : "cvar_5"
                    ]
                  ) * 100,
                y: Number(item.mean_return) * 100,
                name: String(item.asset),
                asset_class: String(item.asset_class),
                date: referenceDates[0],
              }));

        setScatterData(transformedData);

        setRows(filteredData);
        setOriginalRows(finalData);

        // Extract assets and currencies from the data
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
        console.error("Error fetching risk-return table:", err);
        setError("Failed to load risk-return data. Please try again later.");
      }
    };

    fetchRiskData();
  }, [
    referenceDates,
    selectedAssets,
    selectedCurrencies,
    timeHorizon,
    riskMetric,
  ]);

  const handleApplyFilter = (
    newSelectedAssets: string[],
    newSelectedCurrencies: string[]
  ) => {
    // Update the selected filters state
    setSelectedAssets(newSelectedAssets);
    setSelectedCurrencies(newSelectedCurrencies);

    let filteredData = originalRows;

    // Filter by assets if any selected
    if (newSelectedAssets.length > 0) {
      filteredData = filteredData.filter((row) =>
        newSelectedAssets.includes(String(`${row.asset}`))
      );
    }

    // Filter by currencies if any selected
    if (newSelectedCurrencies.length > 0) {
      filteredData = filteredData.filter((row) =>
        newSelectedCurrencies.includes(String(row.currency))
      );
    }

    setRows(filteredData);
  };
  return (
    <div className="h-screen pb-10">
      <div className="flex justify-end">
        <main className="w-full">{children}</main>
        {activeTab === "Table View" && (
          <ExportData
            endpoint="/api/risk-return"
            params={{
              reference_date: referenceDates[0] || "",
              time_interval: isYearly ? "yearly" : "monthly",
              time_horizon: timeHorizon?.toString() || "",
            }}
            baseFilename="risk-return-table"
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
              onTimeHorizonChange={setTimeHorizon}
              assetsColumn={assetsColumn}
              currenciesColumn={currenciesColumn}
              initialSelectedAssets={selectedAssets}
              initialSelectedCurrencies={selectedCurrencies}
              onApplyFilter={handleApplyFilter}
              onDatesChange={handleReferenceDatesChange}
              preSelectedReferenceDates={referenceDates}
              pageName="risk-return"
              initialTimeHorizon={timeHorizon ? timeHorizon : 10}
              onIsYearlyChange={setIsYearly}
              initialIsYearly={isYearly ? isYearly : true}
            />
          </div>

          <DataInsights />

          {error ? (
            <p style={{ color: "red" }}>{error}</p> // Display error message
          ) : (
            <ReturnTable rows={rows} columns={selectedColumns} /> // Display the table
          )}
        </Tab>

        <Tab label="Risk Return Plot">
          <Selectionbar
            key={activeTab}
            hideRiskMetricButton={true}
            onTimeHorizonChange={setTimeHorizon}
            assetsColumn={assetsColumn}
            currenciesColumn={currenciesColumn}
            initialSelectedAssets={selectedAssets}
            initialSelectedCurrencies={selectedCurrencies}
            onApplyFilter={handleApplyFilter}
            onDatesChange={handleReferenceDatesChange}
            preSelectedReferenceDates={referenceDates}
            pageName="risk-return"
            initialTimeHorizon={timeHorizon ? timeHorizon : 10}
            onIsYearlyChange={setIsYearly}
            initialIsYearly={isYearly ? isYearly : true}
          />

          <DataInsights />

          <div className="pl-1">
            {/* Filtering buttons */}
            <ButtonsLine
              description="Risk Metric"
              buttons={[
                {
                  name: "Volatility",
                  defaultSelected: true,
                },
                {
                  name: "VaR (99%)",
                },
                {
                  name: "VaR (95%)",
                },
                {
                  name: "CVaR (99%)",
                },
                {
                  name: "CVaR (95%)",
                },
              ]}
              mode="single"
              onSelectionChange={handleSelectionChange}
            />
          </div>

          {error ? (
            <p style={{ color: "red" }}>{error}</p>
          ) : (
            <div className="space-y-3">
              {/* Legend showing asset classes with corresponding colors */}
              <Legend
                title="Asset Class"
                items={Array.from(
                  new Set(scatterData.map((item) => item.asset_class))
                ).map((assetClass) => {
                  // Determine color based on asset class
                  const color = colorMapString[assetClass.toUpperCase()];
                  // Transform label to title case (first letter capital, rest lowercase)
                  const formattedLabel =
                    assetClass.charAt(0).toUpperCase() +
                    assetClass.slice(1).toLowerCase();
                  return {
                    color,
                    label: formattedLabel,
                  };
                })}
              />

              <ScatterPlot
                data={scatterData}
                riskMetric={riskMetric}
                riskMetricLabel={getRiskMetricLabel(riskMetric)}
                timeHorizon={timeHorizon}
              />
            </div>
          )}
        </Tab>
      </Tabs>
    </div>
  );
};

export default RiskReturnAssumptionsPage;
