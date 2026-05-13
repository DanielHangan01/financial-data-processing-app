"use client";
import { createTheme } from "@mui/material/styles";
import { colors } from "./colors";

const theme = createTheme({
  typography: {
    fontFamily: "Inter",
    h1: {
      // Main headers
      fontSize: "1.875rem", // 30px
      fontWeight: "bold",
      color: colors.text_blue,
    },
    h2: {
      // secondary headers
      fontSize: "1.094rem", // 17.5px
      fontWeight: "normal",
      color: colors.text_blue,
    },
    h3: {
      //info texts, table content
      fontSize: "0.9375rem", // 15px
      fontWeight: "normal",
      color: colors.text_blue,
    },
    h4: {
      fontSize: "0.78125rem", // 10px
      fontWeight: "normal",
      color: colors.text_blue,
    },
  },
  palette: {
    primary: {
      main: colors.text_blue,
      contrastText: colors.white,
    },
    text: {
      primary: colors.text_blue,
      secondary: colors.white,
    },
    white: colors.white,
    black: colors.black,
    blue_background: colors.blue_background,
    grey: colors.grey,
    brandBlue: colors.brandBlue,
    darkBlue: colors.darkBlue,
    blue1: colors.blue1,
    blue2: colors.blue2,
    blue3: colors.blue3,
    blue4: colors.blue4,
    blue5: colors.blue5,
    darkgreen: colors.darkgreen,
    brightGreen: colors.brightGreen,
    purple: colors.purple,
    red: colors.red,
    orange: colors.orange,
    yellow: colors.yellow,
  },
});

export default theme;
