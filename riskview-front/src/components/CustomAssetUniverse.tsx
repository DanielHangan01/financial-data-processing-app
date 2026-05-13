import React, { useState } from "react";
import { ButtonProps } from "@mui/material";
import CustomButton from "./CustomButton";
import CustomAssetFilterModal from "@/components/modals/CustomAssetFilterModal";
import { useTheme } from "@mui/material/styles";

/*  
    Custom Asset Universe Component  

    A reusable button component that opens a modal for selecting a custom asset universe.  
    Users can filter assets and currencies, then apply the selected filters.  
*/

interface CustomAssetUniverseProps extends ButtonProps {
  assetsColumn: string[];
  currenciesColumn: string[];
  initialSelectedAssets?: string[];
  initialSelectedCurrencies?: string[];
  onApplyFilter: (
    selectedAssets: string[],
    selectedCurrencies: string[]
  ) => void;
  shortTitleGray?: boolean;
}

export const CustomAssetUniverse: React.FC<CustomAssetUniverseProps> = ({
  assetsColumn,
  currenciesColumn,
  initialSelectedAssets = [],
  initialSelectedCurrencies = [],
  onApplyFilter,
  shortTitleGray = false,
}) => {
  const theme = useTheme();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleApplyFilter = (newAssets: string[], newCurrencies: string[]) => {
    onApplyFilter(newAssets, newCurrencies);
    setIsModalOpen(false);
  };

  return (
    <div className="flex justify-end">
      <CustomButton
        buttonStyle={"blueOutlined"}
        title={shortTitleGray ? "Specify Assets" : "Custom Asset Universe"}
        onClick={() => setIsModalOpen(true)}
        sx={
          shortTitleGray
            ? {
                color: theme.palette.text.primary,
                borderColor: theme.palette.grey[50],
                paddingLeft: "44px",
                paddingRight: "44px",
              }
            : {}
        }
      >
        {shortTitleGray ? "Specify Assets" : "Custom Asset Universe"}
      </CustomButton>
      <CustomAssetFilterModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        assetsColumn={assetsColumn}
        currenciesColumn={currenciesColumn}
        initialSelectedAssets={initialSelectedAssets}
        initialSelectedCurrencies={initialSelectedCurrencies}
        onApplyFilter={handleApplyFilter}
      />
    </div>
  );
};
