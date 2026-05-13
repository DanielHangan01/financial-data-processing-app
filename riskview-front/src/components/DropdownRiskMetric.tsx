"use client";
/*
    DropdownRiskMetric Component

    This component provides a multi-select dropdown for choosing risk metrics.
    By default, all risk metrics are selected initially.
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
}

const DropdownRiskMetric: React.FC<DropdownRiskMetricProps> = ({
  onChange,
}) => {
  // Default: All metrics are selected
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(riskMetrics);

  const handleChange = (newValue: string | string[]) => {
    const selectedValues = Array.isArray(newValue) ? newValue : [newValue];
    setSelectedMetrics(selectedValues);
    onChange(selectedValues);
  };

  return (
    <ThemeProvider theme={theme}>
      <CustomDropdown
        label="Risk Metric"
        options={riskMetrics}
        value={selectedMetrics}
        onChange={handleChange}
        multiple={true}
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
