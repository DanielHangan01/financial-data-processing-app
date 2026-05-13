"use client";
import React, { useEffect, useState } from "react";
import { Typography } from "@mui/material";
import CustomInputField from "@/components/CustomInputField";
import { colors } from "@/styles/colors";
import { useTheme } from "@mui/material/styles";

export interface RegionEquityParams {
  region: string;
  dividend_yield: number;
  bond_yield: number;
  dilution: number;
  real_gdp: number;
  inflation_year1_10: number;
  inflation_year10_plus: number;
  starting_cape: number;
  target_cape: number;
  repricing_period: number;
}

export interface EquityParams {
  dividend_yield: number;
  bond_yield: number;
  dilution: number;
  inflation_year1_10: number;
  inflation_year10_plus: number;
  real_gdp: number;
  starting_cape: number;
  target_cape: number;
  repricing_period: number;
}

interface EquityParametersProps {
  values: EquityParams;
  onChange?: (field: string, value: number) => void;
}

const EquityParameters: React.FC<EquityParametersProps> = ({
  values,
  onChange,
}) => {
  const theme = useTheme();

  const parameters = React.useMemo(
    () => [
      { label: "Dividend Yield: Year 1", field: "dividend_yield" },
      { label: "Bond Yield: Year 1", field: "bond_yield" },
      { label: "Share Dilution", field: "dilution" },
      { label: "Inflation: Years 1 to 10", field: "inflation_year1_10" },
      { label: "Inflation: After Year 10", field: "inflation_year10_plus" },
      { label: "Real GDP", field: "real_gdp" },
      { label: "Starting CAPE", field: "starting_cape" },
      { label: "Target CAPE", field: "target_cape" },
      { label: "Repricing Period", field: "repricing_period" },
    ],
    []
  );

  const [displayEquity, setDisplayEquity] = useState<Record<string, string>>(
    {}
  );

  // On mount (or when values change), initialize displayEquity from values formatted to two decimals.
  useEffect(() => {
    const initialDisplay: Record<string, string> = {};
    parameters.forEach(({ field }) => {
      initialDisplay[field] = Number(
        values[field as keyof EquityParams]
      ).toFixed(2);
    });
    setDisplayEquity(initialDisplay);
  }, [values, parameters]);

  const handleLocalChange = (field: string, newDisplay: string) => {
    setDisplayEquity((prev) => ({ ...prev, [field]: newDisplay }));
  };

  const handleBlur = (field: string) => {
    const raw = displayEquity[field] || "";
    const numValue = Number(raw);
    onChange?.(field, numValue);
    setDisplayEquity((prev) => ({ ...prev, [field]: numValue.toFixed(2) }));
  };

  return (
    <div>
      <Typography variant="h2" sx={{ marginBottom: "3px" }}>
        Equity Parameters
      </Typography>
      <div
        className="grid grid-cols-3 gap-4 pt-[22px] pb-[33px] pr-[25px] pl-[26px] bg-white rounded-lg border border-[#eeeeee]"
        style={{ height: "250px" }}
      >
        {parameters.map(({ label, field }) => (
          <div key={field}>
            <Typography variant="h4">{label}</Typography>
            <CustomInputField
              type="number"
              accentColor={colors.grey[50]}
              value={displayEquity[field] || ""}
              contentSize={theme.typography.h2.fontSize}
              onChange={(e) => handleLocalChange(field, e.target.value)}
              onBlur={() => handleBlur(field)}
              sx={{
                width: "100%",
                marginTop: "2px",
                marginBottom: "0px",
                "& .MuiOutlinedInput-input": {
                  padding: "7px 16px",
                  fontWeight: 600,
                },
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default EquityParameters;
