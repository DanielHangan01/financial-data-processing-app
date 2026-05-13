"use client";
import React from "react";
import { useRouter } from "next/navigation";
import "../../styles/globals.css";
import { ReturnTable } from "../../components/Table";
import { CustomChip } from "@/components/Chip";
import theme from "@/styles/theme";
import { CustomColor } from "@mui/material/styles";
import { Typography } from "@mui/material";
import { CardActionButton } from "@/components/CardActionButton";
import RiskReturnModal from "@/components/modals/RiskReturnModal";
import ReturnDecompositionModal from "@/components/modals/ReturnDecompositionModal";
import ExplanatoryTextModal from "@/components/modals/ExplanatoryTextModal";
import AssetVisibilityModal from "@/components/modals/AssetVisibilityModal";
import AssetBenchmarkModal from "@/components/modals/AssetBenchmarkModal";
import AssetUniverseManager from "@/components/modals/AssetUniverseManager";
import {
  fetchUpdateHistory,
  UpdateHistoryEntry,
  createCustomAssetUniverse,
  updateCustomAssetUniverse,
  deleteCustomAssetUniverse,
  validateToken,
} from "@/utils/api";
import { toast } from "react-toastify";
import VolatilityModal from "@/components/modals/VolatilityModal";

const colorMap: { [key: string]: CustomColor } = {
  "explanatory-text-update": theme.palette.orange,
  "asset-universe-update": theme.palette.blue2,
  "asset-visibility-change": theme.palette.brightGreen,
  "benchmarks-update": theme.palette.purple,
  "file-upload": theme.palette.red,
  // Fallback color for any unknown types
  default: theme.palette.grey,
};

interface Column<T = string | number> {
  key: string;
  label: string;
  format?: (value: T) => React.ReactNode;
}

const columns: Column[] = [
  {
    key: "type",
    label: "Type",
    format: (value: string | number) => {
      const type = String(value);
      const color = colorMap[type] || colorMap.default;
      // Format the display text to be more readable
      const displayText = type
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
      return (
        <div style={{ width: "fit-content" }}>
          <CustomChip customcolor={color} label={displayText} />
        </div>
      );
    },
  },
  { key: "reference", label: "Reference" },
  { key: "changedBy", label: "Changed By" },
  { key: "dateChanged", label: "Date Changed" },
];

const cards = [
  {
    icon: "risk_return",
    callToAction: "Upload",
    title: "Risk Return Data",
    description: "(max.file size 25MB)",
  },
  {
    icon: "update_data",
    callToAction: "Upload",
    title: "Return Decomposition Data",
    description: "(max.file size 25MB)",
  },
  {
    icon: "asset_benchmark",
    callToAction: "Upload",
    title: "Asset Benchmark Data",
    description: "(max.file size 25MB)",
  },
  {
    icon: "volatility",
    callToAction: "Upload",
    title: "Volatility Data",
    description: "(max.file size 25MB)",
  },
  {
    icon: "explanatory_text",
    callToAction: "Upload",
    title: "Explanatory Text",
    description: "",
  },
  {
    icon: "visibility",
    callToAction: "Change",
    title: "Asset Visibility",
    description: "",
  },
  {
    icon: "manage",
    callToAction: "Manage",
    title: "Custom Asset Universes",
    description: "",
  },
];

const DataManagementPage = ({ children }: { children: React.ReactNode }) => {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = React.useState(false);

  React.useEffect(() => {
    const validateAuthorization = async () => {
      try {
        const validationResult = await validateToken();
        const roles = validationResult.roles;
        if (roles.includes("maintainer")) {
          setIsAuthorized(true);
        } else {
          router.back();
        }
      } catch {
        router.back();
      }
    };

    validateAuthorization();
  }, [router]);

  const [modalState, setModalState] = React.useState({
    type: "",
    isOpen: false,
  });
  const [updateHistory, setUpdateHistory] = React.useState<
    UpdateHistoryEntry[]
  >([]);

  const loadUpdateHistory = async () => {
    try {
      const history = await fetchUpdateHistory();
      setUpdateHistory(history);
    } catch (error) {
      console.error("Failed to load update history:", error);
      toast.error("Failed to load update history");
    }
  };

  React.useEffect(() => {
    loadUpdateHistory();
  }, []);

  const handleCardClick = (type: string) => {
    setModalState({ type, isOpen: true });
  };

  const handleCloseModal = () => {
    setModalState({ type: "", isOpen: false });
  };

  const handleSuccess = () => {
    loadUpdateHistory();
    handleCloseModal();
  };

  const handleCreateUniverse = async (name: string, assets: number[]) => {
    try {
      const response = await createCustomAssetUniverse(name, assets);
      console.log("Universe created successfully:", response);
    } catch (error) {
      console.error("Failed to create universe:", error);
    }
  };

  const handleUpdateUniverse = async (
    assetUniverseId: number,
    assets: number[],
    name: string
  ) => {
    try {
      const response = await updateCustomAssetUniverse(
        assetUniverseId,
        assets,
        name
      );
      console.log("Universe updated successfully:", response);
    } catch (error) {
      console.error("Failed to update universe:", error);
    }
  };

  const handleDeleteUniverse = async (assetUniverseId: number) => {
    try {
      const response = await deleteCustomAssetUniverse(assetUniverseId);
      console.log("Universe updated successfully:", response);
    } catch (error) {
      console.error("Failed to update universe:", error);
    }
  };

  const renderModal = () => {
    switch (modalState.type) {
      case "Risk Return Data":
        return (
          <RiskReturnModal
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
          />
        );

      case "Volatility Data":
        return (
          <VolatilityModal
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
          />
        );

      case "Return Decomposition Data":
        return (
          <ReturnDecompositionModal
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
          />
        );

      case "Explanatory Text":
        return (
          <ExplanatoryTextModal
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
          />
        );
      case "Asset Benchmark Data":
        return (
          <AssetBenchmarkModal
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
          />
        );
      case "Asset Visibility":
        return (
          <AssetVisibilityModal
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
          />
        );

      case "Custom Asset Universes":
        return (
          <AssetUniverseManager
            isOpen={modalState.isOpen}
            onClose={handleCloseModal}
            onSuccess={handleSuccess}
            onCreateUniverse={handleCreateUniverse}
            onUpdateUniverse={handleUpdateUniverse}
            onDeleteUniverse={handleDeleteUniverse}
          />
        );

      default:
        return null;
    }
  };

  if (!isAuthorized) {
    return null;
  }

  return (
    <div className="space-y-8">
      <main className="w-full">{children}</main>
      <div className="flex gap-8 flex-wrap">
        {cards.map((card, index) => (
          <CardActionButton
            key={index}
            icon={card.icon}
            callToAction={card.callToAction}
            title={card.title}
            description={card.description}
            className="w-[250px] h-[100px]"
            onClick={() => handleCardClick(card.title)}
          />
        ))}
      </div>

      {renderModal()}

      <div className="space-y-4">
        <Typography variant="h1" className="text-nowrap">
          Update History
        </Typography>
        <Typography variant="h2" className="text-nowrap">
          Files and texts that have been changed in the last 12 months.
        </Typography>
      </div>
      <ReturnTable
        rows={updateHistory.map((entry) => ({
          type: entry.type,
          reference: entry.reference || "-",
          changedBy: entry.user,
          dateChanged: entry.date,
        }))}
        columns={columns}
      />
    </div>
  );
};

export default DataManagementPage;
