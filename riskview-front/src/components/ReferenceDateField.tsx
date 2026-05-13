import theme from "@/styles/theme";
import { TextField, Typography } from "@mui/material";
import { ChangeEvent } from "react";
/*
    ReferenceDateField Component

    This component is used to capture and validate a reference date input in the format `DD.MM.YYYY`. It displays a text field for the user to input a date, validates the format of the input, and provides feedback if the entered date is invalid.
*/

interface ReferenceDateFieldProps {
  referenceDate: string;
  setReferenceDate: (date: string) => void;
  validateDate?: (date: string) => boolean;
}

const defaultValidateDate = (input: string) => {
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

export const ReferenceDateField: React.FC<ReferenceDateFieldProps> = ({
  referenceDate,
  setReferenceDate,
  validateDate = defaultValidateDate,
}) => {
  const handleDateChange = (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    setReferenceDate(input);
    if (input && !validateDate(input)) {
      e.target.setCustomValidity(
        "Please enter a valid date in DD.MM.YYYY format"
      );
    } else {
      e.target.setCustomValidity("");
    }
  };

  return (
    <>
      <Typography
        variant="h2"
        sx={{
          marginTop: "1rem",
          marginBottom: "5px",
        }}
      >
        Reference Date
      </Typography>
      <TextField
        value={referenceDate}
        onChange={handleDateChange}
        placeholder="(DD.MM.YYYY)"
        sx={{
          mb: 2,
          width: "40%",
          "& fieldset": {
            borderColor: theme.palette.grey[500],
            borderRadius: "8px",
          },
          "& .MuiOutlinedInput-root": {
            height: "40px",
            borderRadius: "8px",
            "&:hover fieldset": {
              borderColor: theme.palette.blue3[900],
            },
            "&.Mui-focused fieldset": {
              borderColor: theme.palette.blue3[900],
              borderWidth: "2px",
            },
          },
        }}
        error={referenceDate !== "" && !validateDate(referenceDate)}
        helperText={
          referenceDate !== "" && !validateDate(referenceDate)
            ? "Please enter a valid date (DD.MM.YYYY)"
            : ""
        }
      />
    </>
  );
};

export default ReferenceDateField;
