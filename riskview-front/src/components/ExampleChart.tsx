"use client";
/*
    ExampleChart Component

    This component renders a simple dual-line chart using the `recharts` library.
    It visualizes two datasets (`uv` and `pv`) over a series of months.
*/

import dynamic from "next/dynamic";
import React from "react";
import { LineChart, Line, XAxis, Tooltip, CartesianGrid } from "recharts";

const Chart = () => {
  const data = [
    { name: "Jan", uv: 4000, pv: 2400 },
    { name: "Feb", uv: 3000, pv: 1398 },
    { name: "Mar", uv: 2000, pv: 9800 },
    { name: "Apr", uv: 2780, pv: 3908 },
    { name: "May", uv: 1890, pv: 4800 },
    { name: "Jun", uv: 2390, pv: 3800 },
    { name: "Jul", uv: 3490, pv: 4300 },
  ];

  return (
    <LineChart
      width={400}
      height={400}
      data={data}
      margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
    >
      <XAxis dataKey="name" />
      <Tooltip />
      <CartesianGrid stroke="#f5f5f5" />
      <Line type="monotone" dataKey="uv" stroke="#ff7300" yAxisId={0} />
      <Line type="monotone" dataKey="pv" stroke="#387908" yAxisId={1} />
    </LineChart>
  );
};

const ExampleChart = dynamic(() => Promise.resolve(Chart), {
  ssr: false,
});

export default ExampleChart;
