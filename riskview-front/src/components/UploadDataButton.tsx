"use client";
/**
 * UploadDataButton Component
 *
 * This component renders a button that, when clicked, uploads data. It is designed to integrate with a backend upload
 * functionality, handling the file or data submission process.
 */
import React from "react";
import CustomButton from "./CustomButton";
import { handleUpload } from "@/utils/api";

interface UploadDataButtonProps {
  disabled?: boolean;
  onSuccess?: () => void;
  uploadData: FormData | Record<string, unknown>;
  endpoint: string;
  method: "POST" | "PUT";
}

export const UploadDataButton: React.FC<UploadDataButtonProps> = ({
  disabled = false,
  onSuccess = () => {},
  uploadData,
  endpoint,
  method,
}) => {
  const handleUploadButton = async () => {
    await handleUpload(endpoint, method, uploadData, onSuccess);
  };

  return (
    <div className="flex justify-end">
      <CustomButton
        buttonStyle="blueSolid"
        onClick={handleUploadButton}
        disabled={disabled}
        sx={{ width: "125px", height: "45px" }}
      >
        Upload
      </CustomButton>
    </div>
  );
};
