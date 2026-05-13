/**
 * Customized Switch Component
 *
 * This component renders a customized switch with a label for selecting the time frequency
 * (Monthly or Yearly).
 */
import * as React from "react";
import { styled } from "@mui/material/styles";
import Switch, { SwitchProps } from "@mui/material/Switch";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

const IOSSwitch = styled((props: SwitchProps) => (
  <Switch focusVisibleClassName=".Mui-focusVisible" disableRipple {...props} />
))(({ theme }) => ({
  width: 42,
  height: 26,
  padding: 0,
  "& .MuiSwitch-switchBase": {
    padding: 0,
    margin: 2,
    transitionDuration: "300ms",
    "&.Mui-checked": {
      transform: "translateX(16px)",
      color: theme.palette.white,
      "& + .MuiSwitch-track": {
        backgroundColor: theme.palette.blue3[900],
        opacity: 1,
        border: 0,
      },
      "&.Mui-disabled + .MuiSwitch-track": {
        opacity: 0.5,
      },
    },
    "&.Mui-focusVisible .MuiSwitch-thumb": {
      color: theme.palette.blue3[900],
      border: "6px solid",
      borderColor: theme.palette.white,
    },
    "&.Mui-disabled .MuiSwitch-thumb": {
      color: theme.palette.grey[100],
    },
    "&.Mui-disabled + .MuiSwitch-track": {
      opacity: 0.7,
    },
  },
  "& .MuiSwitch-thumb": {
    boxSizing: "border-box",
    width: 22,
    height: 22,
  },
  "& .MuiSwitch-track": {
    borderRadius: 26 / 2,
    backgroundColor: theme.palette.blue3[900],
    opacity: 1,
    transition: theme.transitions.create(["background-color"], {
      duration: 500,
    }),
  },
}));

export default function CustomizedSwitches({
  onChange,
  initialValue,
  sx,
}: {
  onChange: (checked: boolean) => void;
  initialValue?: boolean;
  sx?: React.CSSProperties;
}) {
  // Initialize state based on initialValue or default value
  const [checked, setChecked] = React.useState<boolean>(
    initialValue !== undefined ? initialValue : true
  );

  // Update the state when initialValue changes
  React.useEffect(() => {
    if (initialValue !== undefined) {
      setChecked(initialValue);
    }
  }, [initialValue]);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setChecked(event.target.checked);
    onChange(event.target.checked);
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column", // Arrange label and switch vertically
        alignItems: "center",
        position: "relative",
        ...sx,
      }}
    >
      {/* Label for Time Frequency */}
      <Box sx={{ textAlign: "center", marginTop: "20px" }}>
        <Typography
          variant="h4"
          gutterBottom
          sx={{
            position: "absolute",
            top: -5,
            left: 5,
          }}
        >
          Time Frequency
        </Typography>
      </Box>

      {/* Switch with Monthly/Yearly */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          position: "relative",
          width: 160,
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: checked ? "normal" : "bold",
            position: "absolute",
            left: 0,
            transition: "font-weight 300ms",
            width: "50px",
            textAlign: "right",
          }}
        >
          Monthly
        </Typography>
        <Box sx={{ flexGrow: 1, display: "flex", justifyContent: "center" }}>
          <IOSSwitch checked={checked} onChange={handleChange} />
        </Box>
        <Typography
          variant="h4"
          sx={{
            fontWeight: checked ? "bold" : "normal",
            position: "absolute",
            right: 0,
            transition: "font-weight 300ms",
            width: "50px",
            textAlign: "left",
          }}
        >
          Yearly
        </Typography>
      </Box>
    </Box>
  );
}
