/**
 * ReturnDecompositionModal Component
 *
 * This modal allows users to upload a file for updating return decomposition data.
 */

import CustomModal from "@/components/CustomModal";
import { Box } from "@mui/material";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { colors } from "@/styles/colors";
import { UploadDataButton } from "../UploadDataButton";
import Icon from "../Icon";
import CustomButton from "../CustomButton";
import { toast } from "react-toastify";
import ReferenceDateField from "@/components/ReferenceDateField";
import theme from "@/styles/theme";

interface ReturnDecompositionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ReturnDecompositionModal = ({
  isOpen,
  onClose,
  onSuccess,
}: ReturnDecompositionModalProps) => {
  const [referenceDate, setReferenceDate] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const validateDate = (input: string) => {
    const dateRegex = /^(0[1-9]|[12][0-9]|3[01])\.(0[1-9]|1[0-2])\.\d{4}$/;
    if (!dateRegex.test(input)) return false;

    const [day, month, year] = input.split(".").map(Number);
    const date = new Date(year, month - 1, day);
    return (
      date.getDate() === day &&
      date.getMonth() === month - 1 &&
      date.getFullYear() === year
    );
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.name.endsWith(".xlsx") || file.name.endsWith(".xls")) {
          setSelectedFile(file);
        } else {
          toast.error(
            "Invalid file type. Please upload an Excel file (.xlsx or .xls)"
          );
        }
      }
    },
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
      "application/vnd.ms-excel": [".xls"],
    },
    onDropRejected: (fileRejections) => {
      const rejection = fileRejections[0];
      if (rejection) {
        const error = rejection.errors[0];
        if (error.code === "file-invalid-type") {
          toast.error(
            "Invalid file type. Please upload an Excel file (.xlsx or .xls)"
          );
        } else {
          toast.error(`Upload failed: ${error.message}`);
        }
      }
    },
  });

  const formatDateToISO = (dateStr: string): string => {
    if (!dateStr || !validateDate(dateStr)) return "";
    const [day, month, year] = dateStr.split(".").map(Number);
    return `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
  };

  const getUploadData = () => {
    if (!selectedFile || !validateDate(referenceDate)) {
      return {};
    }
    const formData = new FormData();
    const fileBlob = new Blob([selectedFile], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    formData.append("file", fileBlob, selectedFile.name);
    formData.append("reference_date", formatDateToISO(referenceDate));
    return formData;
  };

  const handleSuccess = () => {
    toast.success("File uploaded successfully");
    setSelectedFile(null);
    setReferenceDate("");
    onSuccess();
  };

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Return Decomposition Data"
      titleSx={{
        fontSize: "1.5rem",
        textAlign: "left",
        paddingLeft: "20px",
      }}
    >
      <ReferenceDateField
        referenceDate={referenceDate}
        setReferenceDate={setReferenceDate}
      />
      <CustomButton
        buttonStyle="blueOutlined"
        onClick={() => null}
        sx={{ margin: "10px 0px", height: "35px", width: "100%" }}
      >
        Populate the Return-Decomposition Database via API
      </CustomButton>
      <Box
        {...getRootProps()}
        sx={{
          border: "2px dashed",
          borderColor: theme.palette.grey[500],
          borderRadius: "8px",
          p: 2,
          mt: 1,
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
      <div className="flex justify-end mt-4">
        <UploadDataButton
          uploadData={getUploadData()}
          endpoint="/api/upload/return-decomposition"
          method="POST"
          disabled={!selectedFile || !validateDate(referenceDate)}
          onSuccess={handleSuccess}
        />
      </div>
    </CustomModal>
  );
};

export default ReturnDecompositionModal;
