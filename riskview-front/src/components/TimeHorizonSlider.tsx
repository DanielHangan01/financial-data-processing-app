/**
 * CustomizedSlider Component
 *
 * This component renders a customizable slider for selecting a time horizon.
 * It can display values in years (1Y to 10Y) or months (1M to 12M) based on the `isYearly` prop.
 * The slider value updates when the user interacts with it and triggers the `onValueChange` callback.
 */

import * as React from "react";
import Slider from "@mui/material/Slider";
import { styled } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";

const IOSSlider = styled(Slider)(({ theme }) => ({
  color: theme.palette.grey[100],
  height: 3,
  padding: "10px 0",
  "& .MuiSlider-thumb": {
    height: 13,
    width: 13,
    backgroundColor: theme.palette.white,
    boxShadow: "0 0 2px 0px rgba(0, 0, 0, 0.1)",
    "&:focus, &:hover, &.Mui-active": {
      boxShadow: "0px 0px 3px 1px rgba(0, 0, 0, 0.1)",
    },
  },
  "& .MuiSlider-valueLabel": {
    fontSize: 10,
    fontWeight: "normal",
    top: 3,
    backgroundColor: "unset",
    color: theme.palette.text.primary,
    "&::before": {
      display: "none",
    },
    "& *": {
      background: "transparent",
      color: theme.palette.black,
    },
  },
  "& .MuiSlider-track": {
    border: "none",
    height: 3,
    backgroundColor: theme.palette.blue3[900],
  },
  "& .MuiSlider-rail": {
    opacity: 0.5,
    backgroundColor: theme.palette.grey[100],
  },
  "& .MuiSlider-markLabel": {
    fontFamily: "Inter",
    fontWeight: "normal",
    fontSize: 10,
    marginTop: -12,
    position: "absolute",
    transform: "translateX(-50%)",
    color: theme.palette.text.primary,
  },
}));

export default function CustomizedSlider({
  isYearly,
  initialValue,
  onValueChange,
}: {
  initialValue?: number;
  isYearly: boolean;
  onValueChange: (value: number) => void;
}) {
  const [value, setValue] = React.useState<number>(
    initialValue ? initialValue : 10
  );

  const handleChange = (event: Event, newValue: number | number[]) => {
    const numericValue = newValue as number;
    setValue(numericValue);
    onValueChange(numericValue);
  };

  const marks = isYearly
    ? [
        { value: 1, label: "1Y" },
        { value: 10, label: "10Y" },
      ]
    : [
        { value: 1, label: "1M" },
        { value: 12, label: "12M" },
      ]; // Only show marks for 1Y and 10Y

  return (
    <Box sx={{ width: 320, position: "relative" }}>
      {" "}
      {/* Aligning the Time Horizon label */}
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          position: "relative",
          top: 24,
          marginBottom: "4px",
        }}
      >
        Time Horizon
      </Typography>
      {/* The slider and marks are aligned with the label */}
      <IOSSlider
        value={value}
        onChange={handleChange}
        min={1}
        max={isYearly ? 10 : 12}
        step={1} // Allows selection of each year between 1 and 10
        marks={marks} // Display marks for 1Y and 10Y
        valueLabelDisplay="on" // Show value above thumb
        aria-label="time-horizon-slider"
        sx={{ marginTop: "30px" }}
      />
    </Box>
  );
}
