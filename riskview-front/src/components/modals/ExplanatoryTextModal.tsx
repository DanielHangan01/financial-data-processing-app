/**
 * ExplanatoryTextModal Component
 *
 * This modal allows users to update explanatory text associated with a specific reference date.
 */

import CustomModal from "@/components/CustomModal";
import { TextField } from "@mui/material";
import { useState } from "react";
import { UploadDataButton } from "../UploadDataButton";
import theme from "@/styles/theme";
import ReferenceDateField from "@/components/ReferenceDateField";

interface ExplanatoryTextModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const ExplanatoryTextModal = ({
  isOpen,
  onClose,
  onSuccess,
}: ExplanatoryTextModalProps) => {
  const [explanatoryText, setExplanatoryText] = useState<string>("");
  const [referenceDate, setReferenceDate] = useState<string>("");

  const handleUploadSuccess = () => {
    setExplanatoryText("");
    setReferenceDate("");
    onSuccess();
  };

  const formatDate = (dateStr: string) => {
    const [day, month, year] = dateStr.split(".");
    return `${year}-${month}-${day}`;
  };

  const isFormValid =
    referenceDate.trim() !== "" && explanatoryText.trim() !== "";

  return (
    <CustomModal
      isOpen={isOpen}
      onClose={onClose}
      title="Update Explanatory Text"
      titleSx={{
        fontSize: theme.typography.h2.fontSize,
        textAlign: "left",
        paddingLeft: "20px",
      }}
    >
      <ReferenceDateField
        referenceDate={referenceDate}
        setReferenceDate={setReferenceDate}
      />
      <TextField
        multiline
        rows={6}
        fullWidth
        value={explanatoryText}
        onChange={(e) => setExplanatoryText(e.target.value)}
        placeholder="Enter your explanatory text here..."
        sx={{
          mt: 2,
          borderColor: theme.palette.grey[900],
          "& .MuiOutlinedInput-root": {
            "& fieldset": {
              borderColor: theme.palette.grey[500],
              borderRadius: "8px",
            },
            "&:hover fieldset": {
              borderColor: theme.palette.blue3[900],
            },
            "&:active fieldset": {
              borderColor: theme.palette.blue3[900],
            },
            "&.Mui-focused fieldset": {
              borderColor: theme.palette.blue3[900],
              borderWidth: "2px",
            },
          },
        }}
      />
      <div className="flex justify-end mt-4">
        <UploadDataButton
          disabled={!isFormValid}
          onSuccess={handleUploadSuccess}
          endpoint="/api/reference-date/explanatory-text"
          method="PUT"
          uploadData={{
            reference_date: formatDate(referenceDate),
            explanatory_text: explanatoryText.trim(),
          }}
        />
      </div>
    </CustomModal>
  );
};

export default ExplanatoryTextModal;
