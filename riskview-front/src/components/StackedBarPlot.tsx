/**
 * StackedBarPlot Component
 * 
 * This component renders a stacked bar chart to visualize financial data over multiple reference dates.
 * The data is grouped by asset and displayed as stacked bars representing various financial metrics.
 
 */
import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  TooltipProps,
} from "recharts";
import { Legend } from "../components/Legend";

// Base interface for input data
interface FinancialDataItem {
  [key: string]: string | number;
}

interface LegendItem {
  color: string;
  label: string;
  key?: string;
}

interface FinancialChartData {
  name: string;
  displayDate: string;
  period: string;
  isSpacer?: boolean;
  total_return: number;
  groupIndex?: number;
  dateIndex?: number;
  [key: string]: string | number | boolean | undefined;
}

interface StackedBarPlotProps {
  data: FinancialDataItem[];
  legendItems: Array<LegendItem>;
  referenceDates: string[];
}

const getLegendKey = (label: string): string => {
  return label.toLowerCase().replace(/\s+/g, "_");
};

export const StackedBarPlot: React.FC<StackedBarPlotProps> = ({
  data,
  legendItems,
  referenceDates,
}) => {
  const formatDate = (date: string) => {
    const [year, month] = date.split("-");
    return `${month}-${year}`;
  };

  const chartData = useMemo(() => {
    const transformedData: FinancialChartData[] = [];
    const stackingKeys = legendItems.map(
      (item) => item.key || getLegendKey(item.label)
    );

    const groupedByAsset = data.reduce(
      (acc, item) => {
        const assetKey = (item.asset ||
          item.name ||
          Object.values(item)[0]) as string;
        if (!acc[assetKey]) {
          acc[assetKey] = [];
        }
        acc[assetKey].push(item);
        return acc;
      },
      {} as Record<string, FinancialDataItem[]>
    );

    Object.entries(groupedByAsset).forEach(([asset, items], assetIndex) => {
      const baseItem = items[0];

      referenceDates.forEach((date, dateIndex) => {
        const dateSuffix = `_${date}`;
        const dataPoint: FinancialChartData = {
          name: asset,
          displayDate: formatDate(date),
          period: formatDate(date),
          total_return:
            ((baseItem[`total_return${dateSuffix}`] as number) || 0) * 100,
          groupIndex: assetIndex,
          dateIndex: dateIndex,
        };

        stackingKeys.forEach((key) => {
          dataPoint[key] =
            ((baseItem[`${key}${dateSuffix}`] as number) || 0) * 100;
        });

        transformedData.push(dataPoint);
      });

      if (assetIndex < Object.keys(groupedByAsset).length - 1) {
        const spacerPoint: FinancialChartData = {
          name: `spacer-${assetIndex}`,
          displayDate: "",
          period: "",
          isSpacer: true,
          total_return: 0,
          groupIndex: undefined,
          dateIndex: undefined,
        };

        stackingKeys.forEach((key) => {
          spacerPoint[key] = 0;
        });

        transformedData.push(spacerPoint);
      }
    });

    return transformedData;
  }, [data, referenceDates, legendItems]);

  const CustomTooltip: React.FC<TooltipProps<number, string>> = ({
    active,
    payload,
  }) => {
    if (active && payload && payload.length && !payload[0]?.payload?.isSpacer) {
      return (
        <div className="bg-white p-4 shadow-lg rounded-lg border-[1.5px] border-[#EEEEEE] border-opacity-100 w-fit">
          <p className="font-brand font-semibold text-[#676767] mb-2 truncate">
            {payload[0].payload.name}
          </p>
          {payload.map((item, index) => (
            <p key={index} style={{ color: item.color }}>
              {item.dataKey &&
                item.dataKey
                  .toString()
                  .replace(/_/g, " ") // Replace all underscores with spaces
                  .replace(/\b\w/g, (l) => l.toUpperCase())}{" "}
              {/* Capitalize each word */}:
              {` ${Number(item.value).toFixed(2)}%`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  type CustomTickProps = {
    x: number;
    y: number;
    payload: {
      value: string;
      index: number;
    };
    index: number;
    visibleTicksCount: number;
    width: number;
  };

  const CustomXAxisTick = (props: CustomTickProps): JSX.Element => {
    const { x, y, payload, index, visibleTicksCount, width } = props;
    const item = chartData[payload.index];

    if (item?.isSpacer) return <g />;

    const dateY = y + 10;
    const assetY = y + 30;

    const isFirstDateForAsset =
      index === 0 || chartData[payload.index - 1]?.name !== item?.name;

    let datesInGroup = 1;
    let tempIndex = payload.index;
    while (
      tempIndex < chartData.length - 1 &&
      chartData[tempIndex + 1]?.name === item?.name
    ) {
      datesInGroup++;
      tempIndex++;
    }

    let assetX = x;
    if (datesInGroup > 1 && isFirstDateForAsset) {
      const widthPerItem = width / visibleTicksCount;
      assetX = x + (widthPerItem * (datesInGroup - 1)) / 2;
    }

    const maxLength = referenceDates.length === 1 ? 12 : 20;
    const truncatedName =
      item?.name?.length > maxLength
        ? `${item.name.slice(0, maxLength - 3)}...`
        : item?.name;

    return (
      <g>
        <text x={x} y={dateY} textAnchor="middle" fill="#666" fontSize={12}>
          {item?.displayDate}
        </text>
        {isFirstDateForAsset && (
          <text
            x={assetX}
            y={assetY}
            textAnchor="middle"
            fill="#666"
            fontSize={12}
          >
            {truncatedName}
          </text>
        )}
      </g>
    );
  };

  const minChartWidth = Math.max(800, chartData.length * 50);

  return (
    <div className="w-full">
      <div className="mb-4">
        <Legend items={legendItems} title="Decomposition" />
      </div>
      <div className="w-full bg-white rounded-lg shadow-md p-4">
        <div className="overflow-x-auto">
          <div style={{ minWidth: `${minChartWidth}px`, height: "500px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 20, right: 0, left: 0, bottom: 50 }}
                barGap={0.1}
                maxBarSize={5}
                stackOffset="sign"
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="displayDate"
                  interval={0}
                  height={60}
                  tick={CustomXAxisTick}
                />
                <YAxis
                  label={{ angle: -90, position: "insideLeft" }}
                  domain={["auto", "auto"]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip content={<CustomTooltip />} />

                {legendItems.map((item) => {
                  const color = item.color.startsWith("bg-[")
                    ? item.color.slice(4, -1)
                    : item.color;
                  return (
                    <Bar
                      key={item.key || getLegendKey(item.label)}
                      dataKey={item.key || getLegendKey(item.label)}
                      stackId="a"
                      fill={color}
                      barSize={25}
                    />
                  );
                })}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StackedBarPlot;
