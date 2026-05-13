import {
  Color as MUIColor,
  Palette as MUIPalette,
  PaletteOptions as MUIPaletteOptions,
} from "@mui/material/styles";
import "@mui/material/styles";

declare module "@mui/material/styles" {
  // Extending the Color interface to include custom color gradations
  interface CustomColor {
    900: string; // Primary color == darkest shade
    800?: string; // 2nd darkest shade after the primary color
    700?: string;
    600?: string;
    500?: string;
    400?: string;
    300?: string;
    200?: string;
    100?: string;
    50?: string; // Lightest shade
  }
  // Extending the Palette interface to include custom colors defined for the project's theme.
  interface Palette extends MUIPalette {
    white: string; // For colors with only one shade like white
    black: string;
    blue_background: string;
    text_blue: string;
    brandBlue: CustomColor & MUIColor; // For colors defined with shades
    grey: CustomColor & MUIColor;
    darkBlue: CustomColor;
    blue1: CustomColor;
    blue2: CustomColor;
    blue3: CustomColor;
    blue4: CustomColor;
    blue5: string;
    darkgreen: CustomColor;
    brightGreen: CustomColor;
    purple: CustomColor;
    red: CustomColor;
    orange: CustomColor;
    yellow: CustomColor;
  }
  // Extending the PaletteOptions interface to provide options for defining custom colors in the theme configuration
  interface PaletteOptions extends MUIPaletteOptions {
    white?: string;
    black?: string;
    blue_background?: string;
    text_blue?: string;
    brandBlue?: Partial<CustomColor>;
    grey?: Partial<CustomColor>;
    darkBlue?: Partial<CustomColor>;
    blue1?: Partial<CustomColor>;
    blue2?: Partial<CustomColor>;
    blue3?: Partial<CustomColor>;
    blue4?: Partial<CustomColor>;
    blue5?: string;
    darkgreen?: Partial<CustomColor>;
    brightGreen?: Partial<CustomColor>;
    purple?: Partial<CustomColor>;
    red?: Partial<CustomColor>;
    orange?: Partial<CustomColor>;
    yellow?: Partial<CustomColor>;
  }

  interface TypographyVariants {
    h1: React.CSSProperties;
    h2: React.CSSProperties;
    h3: React.CSSProperties;
  }

  // allow configuration using createTheme
  interface TypographyVariantsOptions {
    h1?: React.CSSProperties;
    h2?: React.CSSProperties;
    h3?: React.CSSProperties;
  }
}

export type Theme = import("@mui/material/styles").Theme;
