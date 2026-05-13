import React from "react";
import Sidebar from "../components/Sidebar"; // Adjust the import path as needed
import "../styles/globals.css"; // Import global styles
import { ThemeProvider } from "@mui/material/styles";
import theme from "../styles/theme";

const RootLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider theme={theme}>
      <html lang="en">
        <body
          className="bg-gray-100 h-screen"
          /*  style={{
            backgroundColor: theme.palette.blue_background,
          }}
          */
        >
          <div className="flex h-full gap-x-4">
            <Sidebar />
            <main className="p-10 w-full overflow-x-hidden">{children}</main>
          </div>
        </body>
      </html>
    </ThemeProvider>
  );
};

export default RootLayout;
