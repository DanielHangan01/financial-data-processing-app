/**
 * AssetBenchmarkModal Component
 *
 * This component provides a modal for uploading benchmark data files in Excel format (.xlsx or .xls).
 * It uses a dropzone for file selection, validates the file type, and allows users to upload the selected file.
 */

import CustomModal from "@/components/CustomModal";
import { Box } from "@mui/material";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { colors } from "@/styles/colors";
import { UploadDataButton } from "../UploadDataButton";
import Icon from "../Icon";
import { toast } from "react-toastify";

interface AssetBenchmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AssetBenchmarkModal = ({
  isOpen,
  onClose,
  onSuccess,
}: AssetBenchmarkModalProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Dropzone that accepts only xlsx or xls files
  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
          setSelectedFile(file);
        } else {
          toast.error("Invalid file type. Please upload an Excel file");
        }
      }
    },
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
  });

  // Create the file data to be uploaded
  const getUploadData = () => {
    if (!selectedFile) {
      return {};
    }
    const formData = new FormData();
    const fileBlob = new Blob([selectedFile], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    formData.append("file", fileBlob, selectedFile.name);
    return formData;
  };

  // Reset the form and close the modal on successful upload
  const handleSuccess = () => {
    toast.success("File uploaded successfully");
    setSelectedFile(null);
    onSuccess();
    onClose();
  };

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Upload Benchmark Data"
      titleSx={{
        fontSize: "1.5rem",
        textAlign: "left",
        paddingLeft: "20px",
      }}
    >
      {/* Dropzone */}
      <Box
        {...getRootProps()}
        sx={{
          border: "2px dashed #cccccc",
          borderRadius: "8px",
          p: 2,
          mt: 2,
          height: "150px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          "&:hover": {
            borderColor: colors.blue3[900],
          },
        }}
      >
        <input {...getInputProps()} />
        <Icon name="upload" size={55} />
        <p className="mt-2">
          {selectedFile
            ? selectedFile.name
            : "Drag and drop files here, or click to select files"}
        </p>
        <p className="text-sm text-gray-500 mt-1">(.xlsx or .xls files only)</p>
      </Box>

      {/* Upload Button */}
      <div className="flex justify-end mt-4">
        <UploadDataButton
          uploadData={getUploadData()}
          endpoint="/api/upload/benchmarks"
          method="POST"
          disabled={!selectedFile}
          onSuccess={handleSuccess}
        />
      </div>
    </CustomModal>
  );
};

export default AssetBenchmarkModal;
