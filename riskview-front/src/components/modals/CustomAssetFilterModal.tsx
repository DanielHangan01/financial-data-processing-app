/**
 * CustomAssetFilterModal Component
 *
 * This modal allows users to filter assets based on predefined universes,
 * asset names, and currencies.
 */

import React, { useState, useEffect } from "react";
import CustomModal from "../CustomModal";
import CustomCheckbox from "@/components/CustomCheckbox";
import CustomButton from "@/components/CustomButton";
import { useTheme } from "@mui/material/styles";
import { Typography } from "@mui/material";
import CustomInputField from "@/components/CustomInputField";
import CustomDropdown, { DesignVariant } from "@/components/CustomDropdown";
import Icon from "@/components/Icon";
import { fetchCustomAssetUniverse, fetchOneAssetUniverse } from "@/utils/api";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  assetsColumn: string[];
  currenciesColumn: string[];
  onApplyFilter: (assets: string[], currencies: string[]) => void;
  initialSelectedAssets?: string[];
  initialSelectedCurrencies?: string[];
}

export const CustomAssetFilterModal: React.FC<Props> = ({
  isOpen,
  onClose,
  assetsColumn,
  currenciesColumn,
  onApplyFilter,
  initialSelectedAssets = [],
  initialSelectedCurrencies = [],
}) => {
  const theme = useTheme();
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>([]);
  const [assetSearch, setAssetSearch] = useState("");
  const [filteredAssets, setFilteredAssets] = useState<string[]>([]);
  const [selectedUniverse, setSelectedUniverse] = useState("");
  const [assetUniverses, setAssetUniverses] = useState<
    { name: string; id: number }[]
  >([]);
  const [currentAssetsColumn, setCurrentAssetsColumn] = useState<string[]>([
    ...assetsColumn,
  ]);

  // Utility function to extract asset name without currency
  const getAssetDisplayName = (fullAssetName: string) => {
    return fullAssetName.split(" ").slice(1).join(" ");
  };

  // Utility function to get assets for a specific currency
  const getAssetsForCurrency = (currency: string) => {
    return currentAssetsColumn.filter((asset) =>
      asset.startsWith(`${currency} `)
    );
  };

  // Reset states when modal opens
  useEffect(() => {
    if (isOpen) {
      // Fetch asset universes from the API
      const fetchAssetUniverses = async () => {
        try {
          const response = fetchCustomAssetUniverse();
          setAssetUniverses(
            (await response).map((universe) => ({
              name: universe.name,
              id: universe.id,
            }))
          );
        } catch (error) {
          console.error("Error fetching asset universes:", error);
        }
      };
      fetchAssetUniverses();

      if (currentAssetsColumn.length === 0) {
        setCurrentAssetsColumn(assetsColumn);
      }

      // Use initial selected states or default to ALL if no initial selection
      const finalSelectedAssets =
        initialSelectedAssets.length > 0
          ? initialSelectedAssets
          : currentAssetsColumn.length == 0
            ? assetsColumn
            : currentAssetsColumn;

      const finalSelectedCurrencies =
        initialSelectedCurrencies.length > 0
          ? initialSelectedCurrencies
          : currenciesColumn;

      setSelectedAssets(finalSelectedAssets);
      setSelectedCurrencies(finalSelectedCurrencies);

      // Filter assets to only show those from selected currencies
      const visibleAssets =
        currentAssetsColumn.length != 0
          ? currentAssetsColumn.filter((asset) =>
              finalSelectedCurrencies.some((currency) =>
                asset.startsWith(`${currency} `)
              )
            )
          : assetsColumn.filter((asset) =>
              finalSelectedCurrencies.some((currency) =>
                asset.startsWith(`${currency} `)
              )
            );
      setFilteredAssets(visibleAssets);

      setAssetSearch("");
    }
    // This hook needs to use the currentAssetsColumn to render only the assets for the selected universe, but we don't want the
    // entire component to re-render when currentAssetsColumn changes. So, we disable the eslint rule for exhaustive-deps.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isOpen,
    currenciesColumn,
    initialSelectedAssets,
    initialSelectedCurrencies,
    assetsColumn,
  ]);

  const handleApply = () => {
    onApplyFilter(selectedAssets, selectedCurrencies);
    onClose();
  };

  const filterAssets = (e: React.ChangeEvent<HTMLInputElement>) => {
    const keyword = e.target.value;
    setAssetSearch(keyword);

    // If the search is empty, show the full asset list as it originally was
    if (keyword.trim() === "") {
      setFilteredAssets([...assetsColumn]);
      return;
    }

    // Determine visible currencies
    const visibleCurrencies =
      selectedCurrencies.length > 0 ? selectedCurrencies : currenciesColumn;

    // Get assets for visible currencies
    const visibleAssets = currentAssetsColumn.filter((asset) =>
      visibleCurrencies.some((currency) => asset.startsWith(`${currency} `))
    );

    if (keyword !== "") {
      // Filter visible assets by search keyword
      const results = visibleAssets.filter((data) =>
        getAssetDisplayName(data).toLowerCase().includes(keyword.toLowerCase())
      );
      setFilteredAssets(results);
    } else {
      // When search is empty, show visible assets
      setFilteredAssets(visibleAssets);
    }
  };

  // Toggle selection for currencies with asset selection logic
  const toggleCurrencySelection = (currency: string) => {
    setSelectedCurrencies((prevCurrencies) => {
      let newSelectedCurrencies;
      if (prevCurrencies.includes(currency)) {
        // Deselect currency
        newSelectedCurrencies = prevCurrencies.filter((c) => c !== currency);

        // Remove assets for this currency
        setSelectedAssets((prevAssets) =>
          prevAssets.filter((asset) => !asset.startsWith(`${currency} `))
        );
      } else {
        // Select currency
        newSelectedCurrencies = [...prevCurrencies, currency];

        // Add all assets for this currency
        const currencyAssets = getAssetsForCurrency(currency);
        setSelectedAssets((prevAssets) => {
          // Create a Set to avoid duplicates
          const updatedAssets = new Set([...prevAssets, ...currencyAssets]);
          return Array.from(updatedAssets);
        });
      }

      // Update filtered assets when currencies change
      const visibleCurrencies =
        newSelectedCurrencies.length > 0
          ? newSelectedCurrencies
          : currenciesColumn;

      const visibleAssets = currentAssetsColumn.filter((asset) =>
        visibleCurrencies.some((c) => asset.startsWith(`${c} `))
      );

      setFilteredAssets(visibleAssets);

      return newSelectedCurrencies;
    });
  };

  // Toggle selection for assets
  const toggleAssetSelection = (asset: string) => {
    setSelectedAssets((prev) =>
      prev.includes(asset)
        ? prev.filter((item) => item !== asset)
        : [...prev, asset]
    );
  };

  // Handles changes in the dropwdown for predefined universes, and updates the assets and currencies accordingly
  const handleUniverseChange = async (selectedValue: string | string[]) => {
    if (typeof selectedValue === "string") {
      setSelectedUniverse(selectedValue);
      if (selectedValue === "All Assets") {
        setCurrentAssetsColumn(assetsColumn);
        setFilteredAssets(assetsColumn);
        setSelectedAssets(assetsColumn);
        setSelectedCurrencies(currenciesColumn);
      } else {
        // Find the selected universe object
        const selectedUniverseObj = assetUniverses.find(
          (universe) => universe.name === selectedValue
        );
        const selectedUniverseId = selectedUniverseObj
          ? selectedUniverseObj.id
          : 1;
        // Fetch the assets for the selected universe
        const assetsForUniverse =
          await fetchOneAssetUniverse(selectedUniverseId);
        // Split the asset names to get the currencies
        const splitAssets = assetsForUniverse.map((asset) =>
          asset.asset_name.split(" ")
        );
        const currenciesColumn = splitAssets.map(
          (asset) => asset[asset.length - 1]
        );
        // Merge the currencies with the asset names
        const final = assetsForUniverse.map(
          (asset, index) => `${currenciesColumn[index]} ${asset.asset_name}`
        );
        const filteredFinal = final.filter((asset) =>
          assetsColumn.includes(asset)
        );
        setCurrentAssetsColumn(filteredFinal);
        setSelectedAssets(filteredFinal);
        setFilteredAssets(filteredFinal);
        const filteredCurrencies = filteredFinal.map(
          (asset) => asset.split(" ")[0]
        );
        setSelectedCurrencies(filteredCurrencies);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Custom Asset Universe"
      contentSx={{
        padding: "p-5",
        gap: "space-y-5",
      }}
    >
      {/* Dropdown for Predefined Universe */}
      <div y-20>
        <CustomDropdown
          label="Choose Predefined Universe"
          options={[
            "All Assets",
            ...assetUniverses.map((universe) => universe.name),
          ]}
          value={selectedUniverse}
          onChange={handleUniverseChange}
          multiple={false} // Single selection
          designVariant={DesignVariant.Blue}
          sx={{
            width: "75%",
          }}
          defaultValue="All Assets"
        />
      </div>

      {/* Main Content: Currency and Assets */}
      <div className="flex flex-row gap-5 h-full items-stretch">
        {/* Choose Currency Section */}
        <div className="flex flex-col w-1/4 pt-2">
          <Typography
            variant="h2"
            sx={{
              fontWeight: "bold",
              marginBottom: "0.5rem", // Equivalent to `mb-2` (8px)
              marginTop: "1rem", // Equivalent to `mt-4` (16px)
            }}
          >
            Choose Currency
          </Typography>
          <div className="flex flex-col border rounded-md p-3 max-h-72 overflow-y-auto">
            {Array.from(new Set(currenciesColumn)).map((currency) => (
              <CustomCheckbox
                sx={{
                  color: theme.palette.grey[500],
                  "&.Mui-checked": {
                    color: theme.palette.blue2[900], // Color for the checked state
                  },
                }}
                key={currency}
                label={currency}
                checked={selectedCurrencies.includes(currency)}
                onChange={() => toggleCurrencySelection(currency)}
              />
            ))}
          </div>
        </div>

        {/* Choose Assets Section */}
        <div className="flex-2 flex-col w-3/4 pt-2">
          <Typography
            variant="h2"
            sx={{
              fontWeight: "bold",
              marginTop: "1rem", // Equivalent to `mt-4` (16px)
            }}
          >
            Choose Assets
          </Typography>
          <CustomInputField
            placeholder="Type asset name"
            value={assetSearch}
            onChange={filterAssets}
            width="100%"
            sx={{ marginBottom: "0px", marginTop: "8px" }}
            endIcon={<Icon name="search" size={16} />}
          />
          <div className="flex flex-col border rounded-md p-3 max-h-60 overflow-y-auto">
            {selectedCurrencies.length === 0 ? (
              <div className="text-center text-gray-500 py-4">
                Please select at least one currency to display assets
              </div>
            ) : filteredAssets.length > 0 ? (
              filteredAssets.map((asset) => (
                <CustomCheckbox
                  sx={{
                    color: theme.palette.grey[500], //"#EEEEEE",
                    "&.Mui-checked": {
                      color: theme.palette.blue2[900], // Color for the checked state
                    },
                  }}
                  key={asset}
                  label={getAssetDisplayName(asset)}
                  checked={selectedAssets.includes(asset)}
                  onChange={() => toggleAssetSelection(asset)}
                />
              ))
            ) : (
              <p>No such asset found</p>
            )}
          </div>
          {/* Asset Counter */}
          <div className="text-xs text-gray-500 mt-2">
            Total Assets: {selectedAssets.length} / {currentAssetsColumn.length}
          </div>
        </div>
      </div>

      {/* Apply Button */}
      <div className="flex justify-end items-end mt-4">
        <CustomButton
          type="button"
          title="Apply"
          className="mt-auto"
          sx={{ padding: "5px 30px", margin: "0px" }}
          onClick={handleApply}
        >
          Apply
        </CustomButton>
      </div>
    </CustomModal>
  );
};

export default CustomAssetFilterModal;
