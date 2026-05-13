/**
 * TimeEvolutionChart Component
 *
 * This component displays a line chart that visualizes the time evolution of various assets and their associated decomposition values over time.
 * It supports multiple assets, each with decomposition data, and allows filtering based on selected decomposition types.
 */

import React, { useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps,
} from "recharts";
import { colors } from "../styles/colors";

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

interface TimeEvolutionChartProps {
  evolutionData: EvolutionData | EvolutionData[];
  selectedButtons: string[];
}

interface TransformedDataEntry {
  date: string;
  originalDate: string;
  [key: string]: number | string;
}

interface CustomTooltipProps extends TooltipProps<number, string> {
  active?: boolean;
  payload?: Array<{
    dataKey: string;
    color: string;
    value: number;
  }>;
  label?: string;
}

const COLORS = [
  colors.darkgreen[700],
  colors.orange[700],
  colors.darkBlue[700],
  colors.yellow[700],
  colors.grey[700],
  colors.brightGreen[700],
  colors.blue2[700],
  colors.blue1[700],
  colors.purple[700],
  colors.blue3[700],
  colors.red[700],
  colors.brandBlue[700],
];

const formatDecompositionName = (name: string) => {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${month}-${year}`;
};

const TimeEvolutionChart: React.FC<TimeEvolutionChartProps> = ({
  evolutionData,
  selectedButtons,
}) => {
  const normalizedData = useMemo(() => {
    const data = Array.isArray(evolutionData)
      ? evolutionData[0]
      : evolutionData;
    return data;
  }, [evolutionData]);

  const transformedData = useMemo(() => {
    if (!normalizedData || !normalizedData.data?.length) return [];

    return normalizedData.data.map((entry) => {
      const row: TransformedDataEntry = {
        date: formatDate(entry.name),
        originalDate: entry.name,
      };
      entry.values.forEach((value) => {
        row[`${value.asset_id}_${value.decomposition_value}`] =
          value.value * 100;
      });
      return row;
    });
  }, [normalizedData]);

  const yDomain = useMemo(() => {
    if (!transformedData.length) return [-10, 10];

    let minValue = Infinity;
    let maxValue = -Infinity;

    transformedData.forEach((entry) => {
      Object.entries(entry).forEach(([key, value]) => {
        if (
          key !== "date" &&
          key !== "originalDate" &&
          typeof value === "number"
        ) {
          minValue = Math.min(minValue, value);
          maxValue = Math.max(maxValue, value);
        }
      });
    });

    const padding = Math.abs(maxValue - minValue) * 0.5;
    return [Math.floor(minValue - padding), Math.ceil(maxValue + padding)];
  }, [transformedData]);

  const legendItems = useMemo(() => {
    if (!normalizedData) return [];
    const { assets } = normalizedData;
    return assets.map((asset, index) => ({
      color: COLORS[index % COLORS.length],
      label: asset.name.split(" ").slice(0, -1).join(" "),
      id: asset.id,
    }));
  }, [normalizedData]);

  const decompositionTypes = useMemo(() => {
    if (!normalizedData) return [];
    const { data } = normalizedData;
    const types = new Set<string>();
    data.forEach((entry) =>
      entry.values.forEach((value) => {
        if (selectedButtons.includes(value.decomposition_value))
          types.add(value.decomposition_value);
      })
    );
    return Array.from(types);
  }, [normalizedData, selectedButtons]);

  const CustomTooltip: React.FC<CustomTooltipProps> = ({
    active,
    payload,
    label,
  }) => {
    if (active && payload && payload.length > 0) {
      const assetGroups = new Map<
        string,
        Array<{ dataKey: string; color: string; value: number }>
      >();

      payload.forEach((entry) => {
        const [assetId] = entry.dataKey.split("_");
        const asset = normalizedData.assets.find(
          (a) => a.id === parseInt(assetId)
        );
        const assetName = asset?.name || "";

        if (!assetGroups.has(assetName)) {
          assetGroups.set(assetName, []);
        }
        assetGroups.get(assetName)?.push(entry);
      });

      return (
        <div className="bg-white p-4 border rounded shadow">
          {Array.from(assetGroups.entries()).map(
            ([assetName, entries], groupIndex) => (
              <div key={groupIndex} className="mb-3">
                <p className="font-bold" style={{ color: entries[0]?.color }}>
                  {assetName} ({label})
                </p>
                {entries.map((entry, index) => {
                  const [, decompositionType] = entry.dataKey.split("_");
                  return (
                    <p
                      key={index}
                      style={{ color: entry.color }}
                      className="ml-2"
                    >
                      {formatDecompositionName(decompositionType)}:{" "}
                      {entry.value.toFixed(2)}%
                    </p>
                  );
                })}
              </div>
            )
          )}
        </div>
      );
    }
    return null;
  };

  if (!normalizedData?.data?.length) return null;

  // Calculate minimum width based on number of data points
  const minScrollWidth = transformedData.length * 50;
  const needsScroll = minScrollWidth > 800; // Threshold for when to enable scrolling

  return (
    <div className="w-full aspect-[16/8] bg-white rounded-lg shadow-md p-4">
      <div className="w-full h-full overflow-x-auto">
        <div
          style={{
            width: needsScroll ? `${minScrollWidth}px` : "100%",
            height: "100%",
          }}
        >
          <ResponsiveContainer>
            <LineChart
              data={transformedData}
              margin={{ top: 20, right: 30, left: 20, bottom: 50 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                interval={0}
                tick={{
                  fontSize: 12,
                  textAnchor: "middle",
                  dy: 10,
                }}
                height={60}
              />
              <YAxis
                label={{
                  value: "Percentage (%)",
                  angle: -90,
                  position: "insideLeft",
                }}
                domain={yDomain}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              {legendItems.map((item) =>
                decompositionTypes.map((decomp) => (
                  <Line
                    key={`${item.id}_${decomp}`}
                    type="monotone"
                    dataKey={`${item.id}_${decomp}`}
                    stroke={item.color}
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                    activeDot={{ r: 8 }}
                    name={`${item.label} - ${formatDecompositionName(decomp)}`}
                  />
                ))
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default TimeEvolutionChart;
