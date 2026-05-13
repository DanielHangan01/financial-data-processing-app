/**
 * Table Component
 *
 * The component renders a customizable table using Material-UI's Table components. It accepts rows and columns as
 * props and displays them in a tabular format. The columns are customizable with options to format the values, and
 * the table supports dynamic styling for specific cell types (e.g., asset class, currency). Additionally, it supports
 * custom chip formatting for certain cell values.
 */

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import Chip from "@mui/material/Chip";
import { useTheme } from "@mui/material/styles";

export interface Row {
  [key: string]: string | number;
}

export interface Column<T = string | number> {
  key: string;
  label: string;
  format?: (value: T) => React.ReactNode;
}

interface ReturnTableProps {
  rows: Row[];
  columns: Column[];
}

export const formatPercentage = (value: string | number): string => {
  return `${(Number(value) * 100).toFixed(2)}%`;
};

export const formatChip = (
  value: string | number,
  colorMap: { [key: string]: { background: string; color: string } },
  style: string
) => {
  const formattedValue =
    style === "UPPER"
      ? String(value)[0].toUpperCase() + String(value).slice(1).toLowerCase()
      : String(value);
  const color = colorMap[formattedValue] || {
    background: "#fff",
    color: "#000",
  };
  return (
    <Chip
      label={formattedValue}
      style={{
        backgroundColor: color.background || "#E0E0E0",
        color: color.color || "#000",
        fontWeight: "bold",
      }}
    />
  );
};

export function ReturnTable({ rows, columns }: ReturnTableProps) {
  const theme = useTheme();
  return (
    <TableContainer
      component={Paper}
      sx={{
        maxHeight: "90vh",
        overflow: "auto",
      }}
    >
      <Table
        stickyHeader
        sx={{ minWidth: 700 }}
        size="small"
        aria-label="customized table"
      >
        <TableHead>
          <TableRow>
            {columns.map((col) => (
              <TableCell
                key={col.key}
                sx={{
                  backgroundColor: "#13A0D3",
                  fontSize: theme.typography.h3.fontSize,
                  color: "white",
                  fontWeight: "bold",
                }}
                align={
                  col.key === "asset_class" || col.key === "currency"
                    ? "center"
                    : "left"
                }
              >
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>
              {columns.map((col) => (
                <TableCell
                  sx={{ fontSize: theme.typography.h2.fontSize }}
                  key={col.key}
                  align={
                    col.key === "asset_class" ||
                    col.key === "currency" ||
                    col.key === "type"
                      ? "center"
                      : "left"
                  }
                >
                  {col.format ? col.format(row[col.key]) : row[col.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
