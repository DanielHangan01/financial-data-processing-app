import { Box, Card, Typography } from "@mui/material";
import React from "react";
import Icon from "./Icon";
import { colors } from "@/styles/colors";

/*  
    Reusable CardActionButton Component  

    A card-styled button that supports click and drag-and-drop file uploads.  
    Displays an icon, title, call-to-action, and optional description.  
*/

interface CardActionButtonProps {
  icon: string;
  callToAction: string;
  title: string;
  description?: string;
  onClick?: () => void;
  onDrop?: (files: FileList) => void;
  accept?: string;
  className?: string;
}

export const CardActionButton: React.FC<CardActionButtonProps> = ({
  icon,
  callToAction,
  title,
  description,
  onClick,
  onDrop,
  accept,
  className,
}) => {
  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();

    if (onDrop && event.dataTransfer.files) {
      onDrop(event.dataTransfer.files);
    }
  };

  const handleFileInput = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onDrop && event.target.files) {
      onDrop(event.target.files);
    }
  };

  return (
    <Card
      elevation={0}
      className={`flex flex-col items-center p-6 cursor-pointer transition-colors duration-200 ease-in-out min-h-[200px] hover:bg-gray-50 border border-gray-200 !rounded-lg ${className}`}
      variant="outlined"
      onClick={onClick}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <Box
        sx={{ marginBottom: "10px", width: "45px", height: "45px" }}
        className="bg-gray-100 flex items-center justify-center rounded-full"
      >
        <Icon name={icon} size={30} />
      </Box>

      <Typography
        variant="h2"
        align="center"
        color={colors.blue1[900]}
        sx={{ marginBottom: "8px" }}
      >
        {callToAction}
      </Typography>

      <Typography
        variant="h2"
        align="center"
        color="primary"
        sx={{ marginBottom: "6px" }}
      >
        {title}
      </Typography>

      {description && description.length > 0 && (
        <Typography variant="h3" align="center" className="mt-2 text-sm">
          {description}
        </Typography>
      )}

      {onDrop && (
        <input
          type="file"
          accept={accept}
          onChange={handleFileInput}
          style={{ display: "none" }}
          id="file-input"
        />
      )}
    </Card>
  );
};
