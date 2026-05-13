"use client";
/*
    Selectionbar Component

    The `Selectionbar` component is used to display various controls for selecting and filtering data. It provides a set of dropdowns, sliders, and a switch to allow users to select assets, currencies, risk metrics, time horizons, and apply custom filters. It also features conditionally rendered elements based on user roles and authorization status. The component is highly customizable and interacts with various other components to apply filters, adjust time horizons, and change selection states.
*/
import React, { useCallback, useMemo, useState } from "react";
import TimeHorizonSlider from "./TimeHorizonSlider";
import DropdownMultiple from "./DropdownMultiple";
import DropdownRiskMetric from "./DropdownRiskMetric";
import DropdownRiskMetricSingle from "./DropdownRiskMetricSingle";
import Switch from "./Switch";
import { Card, CardContent, Box } from "@mui/material";
import CustomAssetFilterModal from "@/components/modals/CustomAssetFilterModal";
import { CustomAssetUniverse } from "./CustomAssetUniverse";
import { useRouter } from "next/navigation";
import { validateToken } from "@/utils/api";

const Selectionbar = ({
  single,
  hideRiskMetricButton,
  hideCustomAssetButton,
  onSelectionChange,
  onTimeHorizonChange,
  initialRiskMetric,
  assetsColumn,
  currenciesColumn,
  onApplyFilter,
  initialSelectedAssets,
  initialSelectedCurrencies,
  onDatesChange,
  preSelectedReferenceDates,
  pageName,
  initialTimeHorizon,
  onIsYearlyChange,
  initialIsYearly,
}: {
  single?: boolean;
  hideRiskMetricButton?: boolean;
  hideCustomAssetButton?: boolean;
  onSelectionChange?: (selected: string[]) => void;
  onTimeHorizonChange: (value: number) => void;
  initialRiskMetric?: string;
  assetsColumn: string[];
  currenciesColumn: string[];
  onApplyFilter: (
    selectedAssets: string[],
    selectedCurrencies: string[]
  ) => void;
  initialSelectedAssets?: string[];
  initialSelectedCurrencies?: string[];
  onDatesChange?: (dates: string[]) => void;
  preSelectedReferenceDates?: string[];
  pageName: string;
  initialTimeHorizon?: number;
  onIsYearlyChange?: (value: boolean) => void;
  initialIsYearly?: boolean;
}) => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = React.useState(false);

  React.useEffect(() => {
    const validateAuthorization = async () => {
      try {
        const validationResult = await validateToken();
        const roles = validationResult.roles;
        if (roles.includes("poweruser") || roles.includes("maintainer")) {
          setIsAuthorized(true);
        }
      } catch {}
    };

    validateAuthorization();
  }, [router]);

  const [isYearly, setIsYearly] = useState<boolean>(
    initialIsYearly ? initialIsYearly : true
  );

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Track selected assets and currencies in the Selectionbar
  const [selectedAssets, setSelectedAssets] = useState<string[]>(
    initialSelectedAssets || []
  );
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>(
    initialSelectedCurrencies || []
  );

  // Memoize the onDatesChange handler to ensure stable reference
  const memoizedOnDatesChange = useCallback(
    (dates: string[]) => {
      if (onDatesChange) {
        onDatesChange(dates);
      }
    },
    [onDatesChange]
  );

  // Memoize preSelectedReferenceDates to ensure stable reference
  const memoizedPreSelectedReferenceDates = useMemo(() => {
    return preSelectedReferenceDates || [];
  }, [preSelectedReferenceDates]);

  // Memoize handleApplyFilter to prevent unnecessary re-renders
  const handleApplyFilter = useCallback(
    (newAssets: string[], newCurrencies: string[]) => {
      setSelectedAssets(newAssets);
      setSelectedCurrencies(newCurrencies);
      onApplyFilter(newAssets, newCurrencies);
      setIsModalOpen(false);
    },
    [onApplyFilter]
  );

  // Memoize handleRiskMetricChange
  const handleRiskMetricChange = useCallback(
    (selectedValues: string[]) => {
      if (onSelectionChange) {
        onSelectionChange(selectedValues);
      }
    },
    [onSelectionChange]
  );

  // Memoize handleSwitchChange
  const handleSwitchChange = useCallback(
    (checked: boolean) => {
      setIsYearly(checked);
      if (onIsYearlyChange) {
        onIsYearlyChange(checked);
      }
    },
    [onIsYearlyChange]
  );

  return (
    <div className="w-full">
      <Card
        elevation={0}
        className="w-full border-[1.5px] border-[#eeeeee]"
        sx={{ borderRadius: "8px", height: "90px" }}
      >
        <CardContent
          className="overflow-x-auto overflow-y-hidden"
          sx={{
            marginTop: "5px",
            display: "flex",
            flexDirection: "row",
            alignItems: "left",
            height: "100%",
            gap: 4,
          }}
        >
          {/* Dropdown for Multiple Selection */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-start",
              alignItems: "center",
              paddingLeft: "16px",
            }}
          >
            <DropdownMultiple
              pageName={pageName}
              onDatesChange={memoizedOnDatesChange}
              preSelectedReferenceDates={memoizedPreSelectedReferenceDates}
            />
          </Box>

          {/* Time Frequency Switch (conditionally rendered) and TimeHorizonSlider */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 2,
            }}
          >
            {/* Ensure the Switch reflects the isYearly state */}
            {isAuthorized && (
              <Switch onChange={handleSwitchChange} initialValue={isYearly} />
            )}
            <TimeHorizonSlider
              isYearly={isYearly}
              onValueChange={onTimeHorizonChange}
              initialValue={initialTimeHorizon}
            />
          </Box>

          {/* Dropdown for Volatility */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {!hideRiskMetricButton &&
              (single ? (
                <DropdownRiskMetricSingle
                  onChange={handleRiskMetricChange}
                  initialRiskMetric={initialRiskMetric}
                />
              ) : (
                <DropdownRiskMetric onChange={handleRiskMetricChange} />
              ))}
          </Box>

          {/* Custom Asset Universe */}
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "flex-end",
              alignItems: "center",
              paddingRight: "16px",
            }}
          >
            {!hideCustomAssetButton && (
              <CustomAssetUniverse
                assetsColumn={assetsColumn}
                currenciesColumn={currenciesColumn}
                initialSelectedAssets={initialSelectedAssets}
                initialSelectedCurrencies={initialSelectedCurrencies}
                onApplyFilter={onApplyFilter}
              />
            )}
          </Box>
        </CardContent>
      </Card>
      <CustomAssetFilterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        assetsColumn={assetsColumn}
        currenciesColumn={currenciesColumn}
        initialSelectedAssets={selectedAssets}
        initialSelectedCurrencies={selectedCurrencies}
        onApplyFilter={handleApplyFilter}
      />
    </div>
  );
};

export default Selectionbar;
