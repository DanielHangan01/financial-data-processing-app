import CustomButton from "./CustomButton";
import { Box, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";

/*  
    Reusable component for displaying a row of selectable buttons with a description.  
    Supports both single and multiple selection modes. 
    Example:  
      <ButtonLine  
        description="Select an option"  
        buttons={[  
          { name: "Option 1", defaultSelected: true },  
          { name: "Option 2" },  
          { name: "Option 3" }  
        ]}  
        mode="multiple"  
        onSelectionChange={(selected) => console.log(selected)}  
      />  
*/

interface ButtonLineProps {
  description: string;
  buttons: { name: string; defaultSelected?: boolean }[];
  mode: "single" | "multiple";
  onSelectionChange?: (selected: string[]) => void;
}

const ButtonLine: React.FC<ButtonLineProps> = ({
  description,
  buttons,
  mode,
  onSelectionChange,
}) => {
  const [selectedButtons, setSelectedButtons] = useState<string[]>(
    buttons
      .filter((button) => button.defaultSelected)
      .map((button) => button.name)
  );

  const handleButtonClick = (buttonName: string) => {
    if (mode === "single") {
      setSelectedButtons([buttonName]);
      if (onSelectionChange) {
        onSelectionChange([buttonName]);
      }
    } else if (mode === "multiple") {
      setSelectedButtons((prev) => {
        const updatedSelection = prev.includes(buttonName)
          ? prev.filter((name) => name !== buttonName)
          : [...prev, buttonName];

        if (onSelectionChange) {
          onSelectionChange(updatedSelection);
        }

        return updatedSelection;
      });
    }
  };

  useEffect(() => {
    if (onSelectionChange) {
      onSelectionChange(selectedButtons);
    }
  }, [selectedButtons, onSelectionChange]);

  return (
    <Box display="flex" alignItems="center" gap={2}>
      <Typography variant="h2" fontWeight="bold">
        {description}
      </Typography>

      {buttons.map((button, index) => (
        <CustomButton
          key={index}
          buttonStyle={"blueOutlined"}
          onClick={() => {
            handleButtonClick(button.name);
          }}
          sx={{
            paddingLeft: "11px",
            paddingRight: "11px",
          }}
          changesStyle={true}
          selected={selectedButtons.includes(button.name)}
        >
          {button.name}
        </CustomButton>
      ))}
    </Box>
  );
};

export default ButtonLine;
