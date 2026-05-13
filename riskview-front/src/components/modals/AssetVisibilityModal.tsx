/**
 * AssetVisibilityModal Component
 *
 * This modal allows users to manage the visibility of assets by selecting or deselecting them from a list.
 */

import React, { useEffect, useState } from "react";
import CustomModal from "../../components/CustomModal";
import CustomCheckbox from "@/components/CustomCheckbox";
import CustomButton from "@/components/CustomButton";
import CustomInputField from "../CustomInputField";
import Icon from "@/components/Icon";
import theme from "@/styles/theme";
import { fetchAssetVisibility, updateAssetVisibility } from "@/utils/api";

interface AssetVisibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AssetVisibilityModal = ({
  isOpen,
  onClose,
  onSuccess,
}: AssetVisibilityModalProps) => {
  const [selectedAssets, setSelectedAssets] = useState<string[]>([]);
  const [originalVisibility, setOriginalVisibility] = useState<
    Array<{ id: number; name: string; visible: boolean }>
  >([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [allAssets, setAllAssets] = useState<string[]>([]); // Asset names

  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setSelectedAssets([]);

      // Fetch visibilities and populate assets
      fetchAssetVisibility().then((visibilities) => {
        const assetNames = visibilities.map((asset) => asset.name);
        const visibleAssets = visibilities
          .filter((asset) => asset.visible)
          .map((asset) => asset.name);

        setAllAssets(assetNames);
        setSelectedAssets(visibleAssets); // Mark visible assets
        setOriginalVisibility(visibilities); // Keep track of original visibility
      });
    }
  }, [isOpen]);

  const filteredAssets = allAssets.filter((asset) =>
    asset.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSave = async () => {
    // Create request body by comparing selectedAssets with originalVisibility
    const requestBody = originalVisibility.map((asset) => ({
      asset_id: asset.id,
      visible: selectedAssets.includes(asset.name), // Determine visibility from selectedAssets
    }));

    try {
      await updateAssetVisibility(requestBody); // Make the POST request
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Failed to update asset visibility:", error);
    }
  };
  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Asset Visibility"
      titleSx={{
        fontSize: "1.5rem",
        textAlign: "left",
        paddingLeft: "20px",
      }}
    >
      <div className="flex-col w-full pt-2">
        <CustomInputField
          placeholder="Search assets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          width="100%"
          sx={{
            marginBottom: "0px",
            marginTop: "8px",
          }}
          endIcon={<Icon name="search" size={16} />}
        />
        <div
          className="flex flex-col border rounded-md p-3"
          style={{ maxHeight: "300px", overflowY: "auto" }}
        >
          {filteredAssets.map((asset) => (
            <CustomCheckbox
              key={asset}
              label={asset}
              checked={selectedAssets.includes(asset)}
              sx={{
                color: theme.palette.grey[500],
                "&.Mui-checked": {
                  color: theme.palette.blue2[900], // Color for the checked state
                },
                marginBottom: "0px",
                marginTop: "8px",
              }}
              onChange={() => {
                setSelectedAssets((prev) =>
                  prev.includes(asset)
                    ? prev.filter((a) => a !== asset)
                    : [...prev, asset]
                );
              }}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end mt-4">
        <CustomButton
          buttonStyle="blueSolid"
          onClick={handleSave}
          sx={{ width: "125px" }}
        >
          Save
        </CustomButton>
      </div>
    </CustomModal>
  );
};

export default AssetVisibilityModal;
