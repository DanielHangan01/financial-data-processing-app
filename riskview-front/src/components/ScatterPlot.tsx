"use client";
/*
    ScatterPlot Component

    This component renders a scatter plot using the `recharts` library. It plots the relationship between a risk metric (e.g., "volatility", "VaR") and the expected return for different assets over a specified time horizon. Each asset is plotted as a point, and the points are grouped by asset name. The component also provides interactive tooltips to display additional details on hover.
*/
import React from "react";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { colorMapString } from "./ColorMap";

// Interface defining the structure of each data point in the scatter plot
interface DataPoint {
  x: number; // Risk metric value
  y: number; // Return value
  name: string; // Asset name
  asset_class: string; // Asset class category
  date: string; // Reference date
}

// Props interface for the ScatterPlot component
interface ScatterPlotProps {
  data: DataPoint[]; // Data points to plot
  timeHorizon: number;
  riskMetric?: string; // Selected risk metric (e.g., "volatility", "VaR")
  riskMetricLabel?: string;
}

const ScatterPlot: React.FC<ScatterPlotProps> = ({
  data,
  timeHorizon,
  riskMetric,
  riskMetricLabel,
}) => {
  const groupedData = data.reduce(
    (acc: { [key: string]: DataPoint[] }, point) => {
      if (!acc[point.name]) {
        acc[point.name] = [];
      }
      acc[point.name].push(point);
      return acc;
    },
    {}
  );

  // Function to determine point color based on asset class
  const getColorByAssetClass = (assetClass: string) => {
    return colorMapString[assetClass.toUpperCase()];
  };

  const trimDate = (date: string) => {
    const parts = date.split("-");
    return `${parts[0]}-${parts[1]}`;
  };

  // Create traces for each group
  const traces = Object.keys(groupedData).map((name) => {
    const points = groupedData[name];
    return (
      <Scatter
        key={name}
        name={name}
        data={points}
        line={{
          stroke: getColorByAssetClass(points[0].asset_class),
          strokeWidth: 1,
          strokeOpacity: 0.5,
        }}
        lineJointType="linear"
        fill="#000000"
      >
        {points.map((entry, index) => (
          <Cell
            key={`cell-${index}`}
            fill={getColorByAssetClass(entry.asset_class)}
          />
        ))}
      </Scatter>
    );
  });

  return (
    // Container with styling for the chart
    <div className="bg-white rounded-lg border-[1.5px] border-[#EEEEEE] h-[70vh] w-full relative pl-4">
      {/* Responsive container to make the chart resize with its container */}
      <ResponsiveContainer width="95%" height="90%">
        <ScatterChart margin={{ top: 30, right: 20, bottom: 20, left: 30 }}>
          <CartesianGrid />

          <XAxis
            type="number"
            dataKey="x"
            name={riskMetric}
            unit="%"
            label={{
              value: `${timeHorizon}Y Expected Asset ${riskMetricLabel} p.a. (%)`,
              position: "bottom",
              style: {
                textAnchor: "middle",
                fill: "#1f2937",
                fontWeight: "bold",
              },
            }}
            stroke="#8D8D8D"
          />

          <YAxis
            type="number"
            dataKey="y"
            name="Expected Return"
            unit="%"
            label={{
              value: `${timeHorizon}Y Expected Asset Return p.a. (%)`,
              angle: -90,
              position: "left",
              style: {
                textAnchor: "middle",
                fill: "#1f2937",
                fontWeight: "bold",
              },
            }}
            stroke="#8D8D8D"
          />

          {/* Custom tooltip showing point details on hover */}
          <Tooltip
            cursor={{ strokeDasharray: "4 4" }}
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                return (
                  <div className="bg-white p-2 border border-gray-200 rounded">
                    <p className="font-bold text-black">
                      {payload[0]?.payload.name}
                    </p>
                    <p className="text-black">
                      Return: {payload[0]?.payload.y.toFixed(2)}%
                    </p>
                    <p className="text-black">
                      {riskMetricLabel}: {payload[0]?.payload.x.toFixed(2)}%
                    </p>
                    <p className="text-black">
                      {" "}
                      Date: {trimDate(payload[0]?.payload.date)}
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          {/* Traces allowing for lines between dots */}
          {traces}
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ScatterPlot;
