/**
 * AssetUniverseManager Component
 *
 * This component provides a modal interface for managing asset universes.
 * Users can create, update, and delete asset universes while selecting assets dynamically.
 */

import React, { useState, useEffect } from "react";
import { Typography } from "@mui/material";
import CustomCheckbox from "@/components/CustomCheckbox";
import CustomButton from "@/components/CustomButton";
import CustomModal from "@/components/CustomModal";
import { useTheme } from "@mui/material/styles";
import CustomInputField from "../CustomInputField";
import {
  fetchCustomAssetUniverse,
  fetchAssets,
  fetchOneAssetUniverse,
} from "@/utils/api";
import Icon from "@/components/Icon";

const getAssetDisplayName = (asset: { name: string } | string) => {
  const name = typeof asset === "string" ? asset : asset.name;
  return name;
};

interface AssetUniverseManagerProps {
  isOpen: boolean;
  onClose: () => void;
  assets?: string[];
  onCreateUniverse?: (name: string, selectedAssets: number[]) => void;
  onUpdateUniverse?: (
    assetUniverseID: number,
    selectedAssets: number[],
    name: string
  ) => void;
  onDeleteUniverse?: (id: number) => void;
  existingUniverses?: Array<{ name: string; assets: string[] }>;
  onSuccess: () => void;
}

const AssetUniverseManager: React.FC<AssetUniverseManagerProps> = ({
  isOpen,
  onClose,
  onSuccess,
  onCreateUniverse,
  onUpdateUniverse,
  onDeleteUniverse,
}) => {
  const theme = useTheme();

  const [universeSearch, setUniverseSearch] = useState("");
  const [selectedUniverse, setSelectedUniverse] = useState<number | null>(null); // Added back
  const [existingUniverses, setExistingUniverses] = useState<
    Array<{ id: number; name: string }>
  >([]);
  const [filteredUniverses, setFilteredUniverses] = useState(existingUniverses);
  const [newUniverseName, setNewUniverseName] = useState("");
  const [newAssetSearch, setNewAssetSearch] = useState("");
  const [filteredNewAssets, setFilteredNewAssets] = useState<
    Array<{ id: number; name: string; currency: string }>
  >([]);
  const [selectedNewAssets, setSelectedNewAssets] = useState<number[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      // Reset the state when the modal is opened
      setSelectedUniverse(null);
      setNewUniverseName("");
      setNewAssetSearch("");
      setSelectedNewAssets([]);
      fetchCustomAssetUniverse().then((universes) => {
        setExistingUniverses(universes);
        setFilteredUniverses(universes);
      });
      fetchAssets().then((assets) => {
        setFilteredNewAssets(assets);
      });
    }
  }, [isOpen]);

  useEffect(() => {
    if (selectedUniverse !== null) {
      fetchOneAssetUniverse(selectedUniverse)
        .then((assets) => {
          const assetIds = assets.map((asset) => asset.asset_id);
          setSelectedNewAssets(assetIds);
        })
        .catch((error) => {
          console.error(
            "Failed to fetch assets for the selected universe:",
            error
          );
        });
    } else {
      // Reset the selected assets if no universe is selected
      setSelectedNewAssets([]);
    }
  }, [selectedUniverse]);

  const handleUniverseSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value.toLowerCase();
    setUniverseSearch(searchTerm);
    const filtered = existingUniverses.filter((universe) =>
      universe.name.toLowerCase().includes(searchTerm)
    );
    setFilteredUniverses(filtered);
  };

  const handleAssetSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value.toLowerCase();
    setNewAssetSearch(searchTerm);

    const filtered = filteredNewAssets.filter(
      (asset): asset is { id: number; name: string; currency: string } =>
        typeof asset === "object" &&
        asset !== null &&
        "name" in asset &&
        typeof asset.name === "string" &&
        asset.name.toLowerCase().includes(searchTerm)
    );

    setFilteredNewAssets(filtered);
  };

  const handleAssetToggle = (asset: number) => {
    setSelectedNewAssets((prev) =>
      prev.includes(asset) ? prev.filter((a) => a !== asset) : [...prev, asset]
    );
  };

  const handleUniverseToggle = (universeId: number) => {
    setSelectedUniverse((prev) => (prev === universeId ? null : universeId));
  };

  const handleCreateAndClose = async () => {
    if (selectedUniverse) {
      setErrorMessage(
        "Please deselect the current universe before creating a new one."
      );
      return;
    }
    if (!newUniverseName) {
      setErrorMessage("Please provide a name for the new universe.");
      return;
    }

    const isDuplicate = existingUniverses.some(
      (universe) =>
        universe.name.toLowerCase() === newUniverseName.toLowerCase()
    );

    if (isDuplicate) {
      setErrorMessage(
        "This name is already used. Please choose a different name."
      );
      return;
    }

    if (selectedNewAssets.length === 0) {
      setErrorMessage("Please select at least one asset for the new universe.");
      return;
    }

    // Reset error and proceed with creation
    setErrorMessage(null);

    try {
      await onCreateUniverse?.(newUniverseName, selectedNewAssets);
      onSuccess?.(); // Call onSuccess only if the API call succeeds
      onClose();
    } catch (error) {
      console.error("Failed to create universe:", error);
      setErrorMessage(
        "An error occurred while creating the universe. Please try again."
      );
    }
  };

  const handleUpdateAndClose = async () => {
    if (!selectedUniverse) {
      setErrorMessage("Please select a universe to update.");
      return;
    }

    const universeName =
      newUniverseName ||
      existingUniverses.find((universe) => universe.id === selectedUniverse)
        ?.name;

    if (!universeName) {
      setErrorMessage("Failed to determine the name of the universe.");
      return;
    }

    if (selectedNewAssets.length === 0) {
      setErrorMessage(
        "Please select at least one asset for the updated universe."
      );
      return;
    }

    // Reset error and proceed with update
    setErrorMessage(null);

    try {
      await onUpdateUniverse?.(
        selectedUniverse,
        selectedNewAssets,
        universeName
      );
      onSuccess?.(); // Call onSuccess only if the API call succeeds
      onClose();
    } catch (error) {
      console.error("Failed to update universe:", error);
      setErrorMessage(
        "An error occurred while updating the universe. Please try again."
      );
    }
  };

  const handleDeleteAndClose = async () => {
    if (!selectedUniverse) {
      setErrorMessage("Please select a universe to delete.");
      return;
    }
    // Reset error and proceed with update
    setErrorMessage(null);

    try {
      await onDeleteUniverse?.(selectedUniverse);
      onSuccess?.(); // Call onSuccess only if the API call succeeds
      onClose();
    } catch (error) {
      console.error("Failed to delete universe:", error);
      setErrorMessage(
        "An error occurred while updating the universe. Please try again."
      );
    }
  };

  if (!isOpen) return null;

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Asset Universes"
      size="md"
      titleSx={{
        fontSize: "1.5rem",
        textAlign: "left",
        paddingLeft: "20px",
      }}
    >
      {errorMessage && (
        <Typography variant="h3" color="error" sx={{ marginBottom: "16px" }}>
          {errorMessage}
        </Typography>
      )}
      <div className="flex gap-8 pt-2">
        {/* Edit Existing Universes Section */}
        <div className="w-1/2">
          <Typography
            variant="h2"
            sx={{
              fontWeight: "bold",
              marginTop: "1rem", // Equivalent to `mt-4` (16px)
            }}
          >
            Edit Existing Universes
          </Typography>
          <CustomInputField
            placeholder="Find Asset Universe"
            value={universeSearch}
            onChange={handleUniverseSearch}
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
            {filteredUniverses.map((universe) => (
              <CustomCheckbox
                key={universe.name}
                label={universe.name}
                checked={selectedUniverse === universe.id}
                onChange={() => handleUniverseToggle(universe.id)}
                sx={{
                  color: theme.palette.grey[500],
                  "&.Mui-checked": {
                    color: theme.palette.blue2[900],
                  },
                }}
              />
            ))}
          </div>

          <div className="flex gap-4 mt-4">
            <CustomButton
              buttonStyle="blueSolid"
              onClick={handleDeleteAndClose}
              sx={{ padding: "5px 30px" }}
            >
              Delete
            </CustomButton>
            <CustomButton
              buttonStyle="blueSolid"
              onClick={handleUpdateAndClose}
              sx={{ padding: "5px 30px" }}
            >
              Update
            </CustomButton>
          </div>
        </div>

        {/* Add New Universe Section */}
        <div className="w-1/2">
          <Typography
            variant="h2"
            sx={{
              fontWeight: "bold",
              marginTop: "1rem", // Equivalent to `mt-4` (16px)
            }}
          >
            Add New Universe
          </Typography>

          <CustomInputField
            placeholder="Asset Universe Name"
            value={newUniverseName}
            onChange={(e) => setNewUniverseName(e.target.value)}
            width="100%"
            sx={{
              marginBottom: "20px",
              marginTop: "8px",
              height: "49px",
            }}
          />
          <CustomInputField
            placeholder="Search assets..."
            value={newAssetSearch}
            onChange={handleAssetSearch}
            width="100%"
            sx={{
              marginBottom: "0px",
              marginTop: "20px",
            }}
            endIcon={<Icon name="search" size={16} />}
          />
          <div
            className="flex flex-col border rounded-md p-3"
            style={{ maxHeight: "300px", overflowY: "auto" }}
          >
            {filteredNewAssets.map((asset) => (
              <CustomCheckbox
                key={asset.name}
                label={getAssetDisplayName(asset)}
                checked={selectedNewAssets.includes(asset.id)}
                onChange={() => handleAssetToggle(asset.id)}
                sx={{
                  color: theme.palette.grey[500],
                  "&.Mui-checked": {
                    color: theme.palette.blue2[900],
                  },
                  //marginTop: "0px",
                }}
              />
            ))}
          </div>

          <div className="flex justify-end mt-4">
            <CustomButton
              buttonStyle="blueSolid"
              onClick={handleCreateAndClose}
              sx={{ width: "125px" }}
            >
              Create
            </CustomButton>
          </div>
        </div>
      </div>
    </CustomModal>
  );
};

export default AssetUniverseManager;
