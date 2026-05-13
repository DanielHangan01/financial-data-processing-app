"use client";
/*
    ExportData Component

    This component facilitates exporting data to a file (typically an Excel file) based on the 
    provided endpoint and parameters. It also supports custom filenames, and can trigger 
    a custom export function when needed.
*/
import React from "react";
import CustomButton from "./CustomButton";
import { exportData } from "@/utils/api";

interface ExportDataProps {
  onExport?: () => void;
  endpoint?: string;
  params?: Record<string, string>;
  baseFilename?: string;
  referenceDates?: string[];
  needsReturnType?: boolean;
}

export const ExportData: React.FC<ExportDataProps> = ({
  onExport,
  endpoint,
  params,
  baseFilename = "data",
  referenceDates,
  needsReturnType = true,
}) => {
  const getFilename = () => {
    return referenceDates && referenceDates.length > 0
      ? `${baseFilename}-${referenceDates[0]}.xlsx`
      : `${baseFilename}.xlsx`;
  };

  const handleExport = async () => {
    if (onExport) {
      onExport();
      return;
    }

    if (endpoint) {
      try {
        await exportData(
          endpoint,
          params || {},
          getFilename(),
          needsReturnType
        );
      } catch (error) {
        console.error("Error exporting data:", error);
      }
    }
  };

  return (
    <CustomButton
      buttonStyle="blueSolid"
      onClick={handleExport}
      title="Export Data"
    >
      Export Data
    </CustomButton>
  );
};
