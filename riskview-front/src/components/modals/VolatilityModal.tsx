/**
 * VolatilityModal Component
 *
 * This modal allows users to upload volatility data files in .pkl or .pickle format.
 */

import CustomModal from "@/components/CustomModal";
import { Box, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { colors } from "@/styles/colors";
import { UploadDataButton } from "../UploadDataButton";
import Icon from "../Icon";
import { toast } from "react-toastify";
import ReferenceDateField from "@/components/ReferenceDateField";
import theme from "@/styles/theme";

interface VolatilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const VolatilityModal = ({
  isOpen,
  onClose,
  onSuccess,
}: VolatilityModalProps) => {
  const [referenceDate, setReferenceDate] = useState<string>("");
  const [currency, setCurrency] = useState<string>("");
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

  const formatDateToISO = (dateStr: string): string => {
    if (!dateStr || !validateDate(dateStr)) return "";
    const [day, month, year] = dateStr.split(".").map(Number);
    return `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.name.endsWith(".pkl") || file.name.endsWith(".pickle")) {
          setSelectedFile(file);
        } else {
          toast.error(
            "Invalid file type. Please upload a .pkl or .pickle file"
          );
        }
      }
    },
    onDropRejected: (fileRejections) => {
      const rejection = fileRejections[0];
      if (rejection) {
        const error = rejection.errors[0];
        if (error.code === "file-invalid-type") {
          toast.error(
            "Invalid file type. Please upload a .pkl or .pickle file"
          );
        } else {
          toast.error(`Upload failed: ${error.message}`);
        }
      }
    },
  });

  const getUploadData = () => {
    if (!selectedFile || !validateDate(referenceDate) || !currency) {
      return {};
    }
    const formData = new FormData();
    formData.append("file", selectedFile, selectedFile.name);
    formData.append("reference_date", formatDateToISO(referenceDate));
    formData.append("currency", currency);
    return formData;
  };

  const handleSuccess = () => {
    toast.success("File uploaded successfully");
    setSelectedFile(null);
    setReferenceDate("");
    setCurrency("");
    onSuccess();
    onClose();
  };

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Volatility Data"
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
      <Typography variant="h2" sx={{ marginBottom: "5px" }}>
        Currency
      </Typography>
      <TextField
        value={currency}
        onChange={(e) => setCurrency(e.target.value)}
        placeholder="(e.g. USD)"
        sx={{
          mb: 2,
          width: "40%",
          "& .MuiOutlinedInput-root": {
            height: "40px",
            "& fieldset": {
              borderColor: theme.palette.grey[500],
              borderRadius: "8px",
            },
            "&:hover fieldset": {
              borderColor: theme.palette.blue3[900],
            },
            "&.Mui-focused fieldset": {
              borderColor: theme.palette.blue3[900],
              borderWidth: "2px",
            },
          },
        }}
      />
      <Box
        {...getRootProps()}
        sx={{
          border: "2px dashed",
          borderColor: theme.palette.grey[500],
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
        <p className="text-sm text-gray-500 mt-1">
          (.pkl and .pickle files only)
        </p>
      </Box>
      <div className="flex justify-end mt-4">
        <UploadDataButton
          uploadData={getUploadData()}
          endpoint="/api/upload/volatility"
          method="POST"
          disabled={!selectedFile || !validateDate(referenceDate) || !currency}
          onSuccess={handleSuccess}
        />
      </div>
    </CustomModal>
  );
};

export default VolatilityModal;
