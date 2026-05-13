import React from "react";
import { FormControlLabel, Checkbox, CheckboxProps } from "@mui/material";

/*  
    Custom Checkbox Component  

    A reusable checkbox component with a label, optional required state, and disabled support.  
*/

interface CustomCheckboxProps extends CheckboxProps {
  label: string;
  required?: boolean;
  disabled?: boolean;
}

const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  label,
  required = false,
  disabled = false,
  ...checkboxProps
}) => {
  return (
    <FormControlLabel
      control={
        <Checkbox
          {...checkboxProps}
          disabled={disabled} // Control disabled state
        />
      }
      label={label}
      required={required} // Indicates if the label should show as required
    />
  );
};

export default CustomCheckbox;
