import theme from "@/styles/theme";
import { CustomColor } from "@mui/material/styles";
import { colors } from "../styles/colors";

/*  
    Color Mapping Utility  

    Defines color mappings for asset classes and currencies using MUI's theme palette.  
    This utility provides two mappings:  

    1. `colorMap`: Maps asset/currency keys to `CustomColor` objects from the theme.  
       Used for applying theme-based color styling in components.  

    2. `colorMapString`: Maps asset/currency keys to string-based HEX color values.  
       Useful when direct color strings are required (e.g., inline styles).  

*/

export const colorMap: { [key: string]: CustomColor } = {
  Bonds: theme.palette.purple,
  Equities: theme.palette.blue3,
  Cash: theme.palette.darkgreen,
  Misc: theme.palette.yellow,
  Private: theme.palette.blue1,

  EUR: theme.palette.purple,
  USD: theme.palette.yellow,
  GBP: theme.palette.brandBlue,
  CNY: theme.palette.blue1,
  JPY: theme.palette.blue2,
  SGD: theme.palette.blue3,
  //CHF is not used currently and i ran out of colors
  CHF: theme.palette.darkgreen,
  TWD: theme.palette.darkgreen,
  HEUR: theme.palette.orange,
  LOC: theme.palette.blue4,
};

export const colorMapString: { [key: string]: string } = {
  BONDS: colors.purple[900],
  EQUITIES: colors.blue3[900],
  CASH: colors.darkgreen[900],
  MISC: colors.yellow[900],
  PRIVATE: colors.blue1[900],

  EUR: colors.purple[900],
  USD: colors.yellow[900],
  GBP: colors.brandBlue[900],
  JPY: colors.blue1[900],
  CNY: colors.blue2[900],
  SGD: colors.blue3[900],
  CHF: colors.darkgreen[900],
  TWD: colors.orange[900],
};
