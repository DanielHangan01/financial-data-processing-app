/**
 * ChangeHistoryModal Component
 *
 * This modal displays a table of change history records, showing updates to market data over time.
 */

import React from "react";
import CustomModal from "@/components/CustomModal";
import { ReturnTable } from "@/components/Table";

interface ChangeHistoryRow {
  referenceDate: string;
  market: string;
  value: string;
  previousValue: string;
  updatedValue: string;
  [key: string]: string;
}

interface ChangeHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  rows: ChangeHistoryRow[];
  columns: { key: string; label: string }[];
}

const ChangeHistoryModal: React.FC<ChangeHistoryModalProps> = ({
  isOpen,
  onClose,
  rows,
  columns,
}) => {
  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Change History"
      size="md"
      contentSx={{
        padding: "p-5",
        gap: "space-y-5",
      }}
    >
      <ReturnTable rows={rows} columns={columns} />
    </CustomModal>
  );
};

export default ChangeHistoryModal;
