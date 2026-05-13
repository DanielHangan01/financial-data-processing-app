"use client";
/*
    DropdownRiskMetric Component

    This component provides a dropdown for selecting a single risk metric.
    It defaults to the first metric in the list unless an `initialRiskMetric` is provided.
*/

import React, { useState } from "react";
import { ThemeProvider } from "@emotion/react";
import theme from "@/styles/theme";
import CustomDropdown, { DesignVariant } from "./CustomDropdown"; // Adjust the path as necessary

// Options for Risk Metrics
const riskMetrics = [
  "Volatility",
  "VaR (99%)",
  "CVaR (99%)",
  "VaR (95%)",
  "CVaR (95%)",
];

interface DropdownRiskMetricProps {
  onChange: (selected: string[]) => void;
  initialRiskMetric?: string;
}

const DropdownRiskMetric: React.FC<DropdownRiskMetricProps> = ({
  onChange,
  initialRiskMetric = riskMetrics[0],
}) => {
  const [selectedMetric, setSelectedMetric] =
    useState<string>(initialRiskMetric);

  const handleChange = (newValue: string | string[]) => {
    const value = Array.isArray(newValue) ? newValue[0] : newValue;
    setSelectedMetric(value);
    onChange([value]);
  };

  return (
    <ThemeProvider theme={theme}>
      <CustomDropdown
        label="Risk Metric"
        options={riskMetrics}
        value={selectedMetric}
        onChange={handleChange}
        multiple={false}
        designVariant={DesignVariant.BlackSmall}
        sx={{
          width: "260px",
          // You can add any additional styling overrides here if needed
        }}
      />
    </ThemeProvider>
  );
};

export default DropdownRiskMetric;
