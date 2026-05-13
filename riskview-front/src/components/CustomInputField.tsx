import React from "react";
/*
    Custom Input Field Component

    A reusable input field component with customizable width, border color, font size, 
    and optional end icon. Built using MUI's `TextField`.
*/

import {
  InputAdornment,
  OutlinedInput,
  TextField,
  TextFieldProps,
} from "@mui/material";
import theme from "@/styles/theme";

type CustomInputFieldProps = TextFieldProps & {
  width?: string | number; // Optional width customization
  accentColor?: string; // Optional border color customization
  contentSize?: string | number;
  endIcon?: React.ReactNode;
};

const CustomInputField: React.FC<CustomInputFieldProps> = ({
  width,
  margin = "dense",
  variant = "outlined",
  contentSize = theme.typography.h3.fontSize,
  accentColor = theme.palette.blue2[900],
  sx,
  endIcon,
  ...props
}) => {
  return (
    <TextField
      margin={margin}
      variant={variant}
      fullWidth
      required
      slots={{ input: OutlinedInput }}
      slotProps={{
        input: {
          endAdornment: endIcon ? (
            <InputAdornment position="start">{endIcon}</InputAdornment>
          ) : undefined,
          style: {
            padding: "0px 5px",
            fontWeight: 400,
          },
        },
      }}
      size="medium"
      sx={{
        "& .MuiOutlinedInput-root": {
          borderRadius: "8px",
          "& fieldset": {
            borderColor: accentColor,
          },
          "&:hover fieldset": {
            borderColor: accentColor,
          },
          "&.Mui-focused fieldset": {
            borderWidth: "2px",
            borderColor: accentColor,
          },
          "&.Mui-focused": {
            "& input": {
              color: theme.palette.text.primary,
            },
          },
        },
        "& .MuiInputLabel-root": {
          color: theme.palette.text.primary,
          fontFamily: theme.typography.fontFamily,
        },
        "& .MuiInputLabel-root.Mui-focused": {
          color: accentColor,
          fontSize: contentSize,
          fontFamily: theme.typography.fontFamily,
          fontWeight: "bold",
        },
        width: width || "100%",
        marginBottom: "16px",
        marginTop: "16px",
        ...sx,
      }}
      {...props}
    />
  );
};

export default CustomInputField;
