"use client";
/*
    Custom Dropdown Component  

    A reusable dropdown component with styling variations, multi-select support, 
    and an optional label. Designed for flexibility and accessibility using MUI's `Select`.  
*/

import React, { useState } from "react";
import {
  MenuItem,
  FormControl,
  Select,
  SelectChangeEvent,
  OutlinedInput,
  Typography,
  SxProps,
  Theme,
  Tooltip,
  Box,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import ListItemText from "@mui/material/ListItemText";

export enum DesignVariant {
  BlackSmall = "blackSmall",
  BlackBig = "blackBig",
  Blue = "blue",
}

interface CustomDropdownProps {
  options: string[];
  defaultValue?: string;
  onChange: (value: string | string[]) => void;
  designVariant?: DesignVariant;
  sx?: SxProps<Theme>;
  multiple?: boolean;
  value?: string | string[];
  label?: string | React.ReactNode;
  allowEmptySelection?: boolean; // New prop added
  iconComponent?: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const MenuProps = {
  PaperProps: {
    style: {
      width: "160px",
      maxHeight: 300,
    },
  },
};

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  defaultValue = "Select an option",
  onChange,
  designVariant = DesignVariant.BlackSmall,
  sx = {},
  multiple = false,
  value: controlledValue,
  label,
  allowEmptySelection = true, // Default to allowing empty selection
  iconComponent: IconComp,
}) => {
  const [internalValue, setInternalValue] = useState<string | string[]>(
    multiple ? [] : ""
  );
  const theme = useTheme();

  // Determine the value to use (controlled vs uncontrolled)
  const value = controlledValue !== undefined ? controlledValue : internalValue;

  // Handle internal changes and pass the value to the parent
  const handleChange = (event: SelectChangeEvent<typeof value>) => {
    const newValue = event.target.value as string | string[];

    // Only prevent empty selection if multiple is true, and allowEmptySelection is false
    if (
      !allowEmptySelection &&
      multiple &&
      Array.isArray(newValue) &&
      newValue.length === 0
    ) {
      // If empty selection is not allowed, revert to the previous state or enforce one selection
      return;
    }

    setInternalValue(newValue);
    onChange(newValue); // Pass the value directly
  };

  const baseStyles = {
    borderRadius: "8px",
    fontFamily: theme.typography.fontFamily,
    color: theme.palette.text.primary,
    "& .MuiSelect-select": {
      display: "flex",
      alignItems: "center",
      overflow: "hidden",
      whiteSpace: "nowrap",
      textOverflow: "ellipsis",
    },
  };

  const blackStyles = {
    "& .MuiOutlinedInput-root": {
      fontSize: theme.typography.h2.fontSize,
      fontWeight: "bold",
      color: theme.typography.h2.color,
      height: "37px",
      "& fieldset": {
        borderColor: theme.palette.grey[50],
        borderRadius: "8px",
      },
      "&:hover fieldset": {
        borderColor: theme.palette.blue3[900],
        borderWidth: "1px",
      },
      "&.Mui-focused fieldset": {
        borderWidth: "2px",
        borderColor: theme.palette.blue3[900],
      },
      "& .MuiOutlinedInput-input": {
        height: "37px",
        boxSizing: "border-box",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        fontSize: theme.typography.h2.fontSize,
      },
    },
  };

  const blueStyles = {
    "& .MuiOutlinedInput-root": {
      height: "56px",
      fontSize: theme.typography.h2.fontSize,
      borderColor: theme.palette.blue2[900],
      borderRadius: "8px",
      "& .MuiOutlinedInput-input": {
        paddingTop: theme.spacing(1.5),
        paddingBottom: theme.spacing(1.5),
        boxSizing: "border-box",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
        fontSize: theme.typography.h2.fontSize,
      },
      "& fieldset": {
        borderColor: theme.palette.blue2[900],
      },
      "&:hover fieldset": {
        borderColor: theme.palette.blue2[900],
      },
      "&.Mui-focused fieldset": {
        borderWidth: "2px",
        borderColor: theme.palette.blue2[900],
      },
    },
  };

  const renderValue = (selected: string | string[]) => {
    if (!selected || (Array.isArray(selected) && selected.length === 0)) {
      return (
        <Typography
          variant="h2"
          sx={{
            color: theme.palette.grey[500],
          }}
        >
          {defaultValue}
        </Typography>
      );
    }

    if (Array.isArray(selected)) {
      const maxDisplay = 2;
      const displayItems = selected.slice(0, maxDisplay);
      const remainingCount = selected.length - maxDisplay;
      const displayText = `${displayItems.join(", ")}${
        remainingCount > 0 ? ` +${remainingCount} more` : ""
      }`;

      return (
        <Tooltip title={selected.join(", ")} arrow>
          <Typography
            variant="h2"
            sx={{
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {displayText}
          </Typography>
        </Tooltip>
      );
    }

    return selected;
  };

  const appliedStyles =
    designVariant === DesignVariant.Blue ? blueStyles : blackStyles;

  return (
    <Box>
      {/* applying label styling for a set label */}
      {label && (
        <Typography
          variant={designVariant === DesignVariant.BlackSmall ? "h4" : "h2"}
          sx={{
            marginBottom: "4px",
            fontWeight:
              designVariant === DesignVariant.Blue ? "bold" : "normal",
          }}
        >
          {label}
        </Typography>
      )}
      <FormControl
        size="small"
        sx={{
          boxSizing: "border-box",
          ...baseStyles,
          ...appliedStyles,
          ...sx,
        }}
      >
        <Select
          multiple={multiple}
          value={value}
          onChange={handleChange}
          displayEmpty
          input={<OutlinedInput />}
          MenuProps={MenuProps}
          renderValue={renderValue}
          IconComponent={IconComp}
          sx={{
            borderRadius: "8px",
          }}
        >
          {options.map((option) => (
            <MenuItem
              key={option}
              value={option}
              sx={{
                height: "30px",
                "&:hover": {
                  backgroundColor: theme.palette.grey[50],
                },
              }}
            >
              <ListItemText
                primary={option}
                sx={{
                  margin: 0,
                  "& .MuiTypography-root": {
                    fontSize: theme.typography.h2.fontSize,
                    fontFamily: theme.typography.fontFamily,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  },
                }}
              />
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

export default CustomDropdown;
