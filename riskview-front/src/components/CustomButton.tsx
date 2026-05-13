"use client";
/*  Reusable component for implementing 2 different button styles
    You can select between 2 default designes: "blueSolid" and "blueOutlined"; 
    To implement the desired design - set buttonStyle parameter to "blueSolid" or "blueOutlined"
    Additionally you can add some changes and setting values to sx and props by using arguments
    Example: 
      <CustomButton
        buttonStyle="blueSolid"
        type="submit"
        title="Submit"
        sx={{ margin: "8px 0px" }}
      >
        Sign in
      </CustomButton>
    */
import { Button, ButtonProps } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { FormEvent } from "react";

interface CustomButtonProps extends ButtonProps {
  type?: "button" | "submit" | "reset";
  children?: React.ReactNode;
  title?: string;
  onClick?: (event?: FormEvent<HTMLButtonElement>) => void;
  buttonStyle?: "blueSolid" | "blueOutlined";
  changesStyle?: boolean;
  selected?: boolean;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  type = "button",
  children,
  title,
  onClick,
  buttonStyle = "blueSolid",
  changesStyle = false,
  selected = false,
  sx,
  ...props // Explicitly define the rest parameter to capture additional props
}) => {
  const theme = useTheme();

  const styleProps = {
    blueSolid: {
      padding: "8px 10px",
      background: theme.palette.blue3[900],
      borderColor: theme.palette.blue3[900],
      color: theme.palette.white,
      fontSize: "1.088rem",
      "&:hover": {
        backgroundColor: changesStyle
          ? theme.palette.blue3[900]
          : theme.palette.blue2[900],
        borderColor: changesStyle
          ? theme.palette.blue3[900]
          : theme.palette.blue2[900],
        boxShadow: "none",
      },
    },
    blueOutlined: {
      padding: "5px 5.5px",
      background: theme.palette.white,
      color: theme.palette.blue3[900],
      fontSize: theme.typography.h3.fontSize,
      "&:hover": {
        backgroundColor: changesStyle ? "inherit" : theme.palette.grey[100],
        borderColor: changesStyle
          ? theme.palette.blue3[900]
          : theme.palette.blue2[900],
        color: changesStyle
          ? theme.palette.blue3[900]
          : theme.palette.blue2[900],
        boxShadow: "none",
      },
    },
    buttonsLineBlueSolid: {
      padding: "5px 5.5px",
      background: theme.palette.blue3[900],
      borderColor: theme.palette.blue3[900],
      color: theme.palette.white,
      fontSize: theme.typography.h3.fontSize,
      "&:hover": {
        backgroundColor: theme.palette.blue2[900],
        borderColor: theme.palette.blue2[900],
        boxShadow: "none",
      },
    },
  };

  const activeStyle = selected
    ? {
        ...styleProps["blueSolid"],
        fontSize: theme.typography.h3.fontSize,
        padding: "5px 5.5px",
      }
    : styleProps[buttonStyle || "blueOutlined"];

  return (
    <Button
      type={type}
      title={title}
      variant="contained"
      color="primary"
      onClick={onClick}
      sx={{
        textTransform: "none",
        height: "fit-content",
        width: "fit-content",

        borderRadius: "8px",
        borderWidth: "2px",
        borderStyle: "solid",

        boxShadow: "none",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        whiteSpace: "nowrap",
        fontWeight: "bold",
        "&.Mui-disabled": {
          backgroundColor: theme.palette.grey[400],
          color: theme.palette.grey[800],
          cursor: "not-allowed",
          borderColor: theme.palette.grey[400],
          opacity: 0.7,
        },
        fontFamily: theme.typography.fontFamily,
        ...activeStyle,
        ...sx,
      }}
      {...props} // Spread the additional props onto the MUI Button
    >
      {children}
    </Button>
  );
};

export default CustomButton;
