"use client";
import React, { useEffect, useState } from "react";
import { Typography, Switch } from "@mui/material";
import CustomInputField from "@/components/CustomInputField";
import { colors } from "@/styles/colors";
import CustomDropdown, { DesignVariant } from "../CustomDropdown";

export interface FixedIncomeParameter {
  year: number;
  value: number;
}

export interface RegionFixedIncomeParams {
  region: string;
  quarterly: FixedIncomeParameter[];
  yearly: FixedIncomeParameter[];
}

export interface FixedIncomeParams {
  quarterly: FixedIncomeParameter[];
  yearly: FixedIncomeParameter[];
}

export interface FixedIncomeParametersProps {
  quarterly: FixedIncomeParameter[];
  yearly: FixedIncomeParameter[];
  defaultQuarterly?: FixedIncomeParameter[];
  defaultYearly?: FixedIncomeParameter[];
  onChange?: (
    term: "quarterly" | "yearly",
    index: number,
    value: number
  ) => void;
  onValueTypeChange?: (isAbsolute: boolean) => void;
  termView: string;
  onTermViewChange?: (value: string) => void;
}

const FixedIncomeParameters: React.FC<FixedIncomeParametersProps> = ({
  quarterly,
  yearly,
  defaultQuarterly,
  defaultYearly,
  onChange,
  onValueTypeChange,
  termView,
  onTermViewChange,
}) => {
  const [isAbsolute, setIsAbsolute] = useState(true);
  const [values, setValues] = useState<FixedIncomeParameter[]>(quarterly);
  const [displayValues, setDisplayValues] = useState<string[]>([]);

  const currentTerm: "quarterly" | "yearly" =
    termView === "3M Interest Rate" ? "quarterly" : "yearly";

  // Update values and display values when props or termView change.
  useEffect(() => {
    const newValues = termView === "3M Interest Rate" ? quarterly : yearly;
    setValues(newValues);
    if (!isAbsolute && currentTerm === "quarterly" && defaultQuarterly) {
      setDisplayValues(
        newValues.map((item, i) =>
          (item.value - (defaultQuarterly[i]?.value ?? 0)).toFixed(2)
        )
      );
    } else if (!isAbsolute && currentTerm === "yearly" && defaultYearly) {
      setDisplayValues(
        newValues.map((item, i) =>
          (item.value - (defaultYearly[i]?.value ?? 0)).toFixed(2)
        )
      );
    } else {
      setDisplayValues(newValues.map((item) => item.value.toFixed(2)));
    }
  }, [
    quarterly,
    yearly,
    termView,
    isAbsolute,
    currentTerm,
    defaultQuarterly,
    defaultYearly,
  ]);

  const handleValueTypeChange = () => {
    const newType = !isAbsolute;
    setIsAbsolute(newType);
    onValueTypeChange?.(newType);
    if (newType) {
      setDisplayValues(values.map((item) => item.value.toFixed(2)));
    } else {
      if (currentTerm === "quarterly" && defaultQuarterly) {
        setDisplayValues(
          values.map((item, i) =>
            (item.value - (defaultQuarterly[i]?.value ?? 0)).toFixed(2)
          )
        );
      } else if (currentTerm === "yearly" && defaultYearly) {
        setDisplayValues(
          values.map((item, i) =>
            (item.value - (defaultYearly[i]?.value ?? 0)).toFixed(2)
          )
        );
      }
    }
  };

  const handleLocalChange = (index: number, newDisplay: string) => {
    setDisplayValues((prev) => {
      const updated = [...prev];
      updated[index] = newDisplay;
      return updated;
    });
  };

  const handleBlur = (index: number) => {
    const rawValue = displayValues[index];
    const deltaOrAbs = Number(rawValue);
    let newAbs: number;
    if (isAbsolute) {
      newAbs = deltaOrAbs;
    } else {
      if (currentTerm === "quarterly" && defaultQuarterly) {
        newAbs = (defaultQuarterly[index]?.value ?? 0) + deltaOrAbs;
      } else if (currentTerm === "yearly" && defaultYearly) {
        newAbs = (defaultYearly[index]?.value ?? 0) + deltaOrAbs;
      } else {
        newAbs = deltaOrAbs;
      }
    }
    onChange?.(currentTerm, index, newAbs);
    if (isAbsolute) {
      setDisplayValues((prev) => {
        const updated = [...prev];
        updated[index] = newAbs.toFixed(2);
        return updated;
      });
    } else {
      let defVal = 0;
      if (currentTerm === "quarterly" && defaultQuarterly) {
        defVal = defaultQuarterly[index]?.value ?? 0;
      } else if (currentTerm === "yearly" && defaultYearly) {
        defVal = defaultYearly[index]?.value ?? 0;
      }
      setDisplayValues((prev) => {
        const updated = [...prev];
        updated[index] = (newAbs - defVal).toFixed(2);
        return updated;
      });
    }
  };

  return (
    <div>
      <Typography variant="h2" sx={{ marginBottom: "3px" }}>
        Fixed Income Parameters
      </Typography>
      <div
        className="pt-[22px] pb-[33px] pr-[25px] pl-[26px] bg-white rounded-lg border border-[#eeeeee]"
        style={{ height: "250px" }}
      >
        <div className="flex justify-between">
          <div style={{ marginBottom: "17px" }}>
            <Typography variant="h4" className="mb-1">
              Term View
            </Typography>
            <CustomDropdown
              options={["3M Interest Rate", "10Y Interest Rate"]}
              defaultValue="Select Term View"
              value={termView}
              onChange={(value) => {
                if (onTermViewChange) {
                  onTermViewChange(value as string);
                }
              }}
              designVariant={DesignVariant.BlackSmall}
              sx={{ width: "200px" }}
            />
          </div>

          <div>
            <Typography variant="h4" className="mb-1">
              Value Type
            </Typography>
            <div className="flex items-center gap-2">
              <Typography
                variant="h3"
                sx={{
                  width: 60,
                  textAlign: "center",
                  fontWeight: isAbsolute ? "bold" : "normal",
                  color: isAbsolute ? colors.blue3["900"] : "black",
                }}
              >
                Absolute
              </Typography>
              <Switch
                checked={!isAbsolute}
                onChange={handleValueTypeChange}
                disableRipple
                sx={{
                  width: 50,
                  height: 28,
                  padding: 0,
                  "& .MuiSwitch-track": {
                    backgroundColor: colors.blue3["900"],
                    borderRadius: 14,
                  },
                  "& .MuiSwitch-thumb": {
                    width: 24,
                    height: 24,
                    color: "#fff",
                  },
                  "& .MuiSwitch-switchBase": {
                    padding: 0,
                    top: "50%",
                    left: 2,
                    transform: "translateY(-50%)",
                    "&:hover": { backgroundColor: "transparent" },
                    "&.Mui-checked": {
                      left: 24.5,
                      transform: "translateY(-50%)",
                      "& .MuiSwitch-thumb": { color: "#fff" },
                      "& + .MuiSwitch-track": {
                        backgroundColor: colors.blue3["900"],
                        opacity: 1,
                      },
                    },
                  },
                }}
              />
              <Typography
                variant="h3"
                sx={{
                  width: 40,
                  textAlign: "center",
                  fontWeight: isAbsolute ? "normal" : "bold",
                  color: isAbsolute ? "black" : colors.blue3["900"],
                }}
              >
                Delta
              </Typography>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-5 gap-4">
            {values.slice(0, 5).map((entry, index) => (
              <div key={index}>
                <Typography variant="h4" sx={{ marginBottom: "2px" }}>
                  Year {entry.year}
                </Typography>
                <CustomInputField
                  type="number"
                  accentColor={colors.grey[50]}
                  value={displayValues[index] ?? entry.value.toFixed(2)}
                  onChange={(e) => handleLocalChange(index, e.target.value)}
                  onBlur={() => handleBlur(index)}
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

          <div className="grid grid-cols-5 gap-4" style={{ marginTop: "17px" }}>
            {values.slice(5, 10).map((entry, index) => (
              <div key={index + 5}>
                <Typography variant="h4" sx={{ marginBottom: "2px" }}>
                  Year {entry.year}
                </Typography>
                <CustomInputField
                  type="number"
                  accentColor={colors.grey[50]}
                  value={displayValues[index + 5] ?? entry.value.toFixed(2)}
                  onChange={(e) => handleLocalChange(index + 5, e.target.value)}
                  onBlur={() => handleBlur(index + 5)}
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
      </div>
    </div>
  );
};

export default FixedIncomeParameters;
