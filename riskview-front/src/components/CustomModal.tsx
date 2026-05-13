import React from "react";
/*
    Custom Modal Component

    A reusable modal component built with MUI's `Dialog`, allowing for customizable 
    title, content styling, and modal size.
*/

import {
  Dialog,
  DialogContent,
  Typography,
  IconButton,
  useTheme,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { SxProps, Box, Breakpoint } from "@mui/material";
import "../styles/globals.css";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  titleSx?: SxProps;
  contentSx?: SxProps;
  size?: Breakpoint;
  boxSx?: SxProps;
  children: React.ReactNode;
}

const CustomModal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  titleSx,
  contentSx,
  size = "sm",
  boxSx,
  children,
}) => {
  const theme = useTheme();
  if (!isOpen) return null;

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth={size}
      fullWidth
      aria-labelledby="custom-modal-title"
      PaperProps={{
        sx: {
          borderRadius: "8px",
          backgroundColor: theme.palette.blue_background,
        },
      }}
    >
      <IconButton
        onClick={onClose}
        sx={{
          position: "absolute",
          right: 0,
          top: 0,
          fontSize: theme.typography.h1.fontSize,
          backdropFilter: "blur(2px)",
        }}
        aria-label="close"
      >
        <CloseIcon />
      </IconButton>
      {title && (
        <Box
          sx={{
            textAlign: "center",
            paddingTop: "20px",
            backgroundColor: theme.palette.blue_background,
            ...boxSx,
          }}
        >
          <Typography
            id="custom-modal-title"
            variant="h1"
            component="h1"
            sx={{
              ...titleSx,
            }}
          >
            {title}
          </Typography>
        </Box>
      )}
      <DialogContent
        sx={{
          padding: "20px",
          ...contentSx,
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
};

export default CustomModal;
