"use client";
/*
    Icon Component

    A reusable icon component that renders SVG icons from a provided set of icons (from `iconsMap`).
    It allows customization of the icon's size, color, and accessibility features, making it a versatile 
    option for rendering scalable vector icons in various parts of the application.
*/
import React from "react";
import { SvgIcon as MuiSvgIcon } from "@mui/material";
import { iconsMap } from "@/assets/icons";

interface IconProps {
  name: string; // Name of the SVG icon file (key in iconsMap)
  size?: number; // Width & height in px
  color?: string; // Fill color
  title?: string; // Tooltip or accessible name for the icon
  ariaHidden?: boolean; // Hide the icon from assistive technologies
  className?: string;
}

const Icon: React.FC<IconProps> = ({
  name,
  size = 24,
  color = "transparent",
  title,
  ariaHidden = false,
  className,
}) => {
  // If the name doesn't exist or is invalid, use the "fallback" icon
  const SelectedIcon = iconsMap[name] || iconsMap["fallback"];
  if (!iconsMap[name]) {
    console.warn(`Icon "${name}" not found. Falling back to "fallback.svg".`);
  }

  return (
    <MuiSvgIcon
      component={SelectedIcon}
      sx={{
        width: size,
        height: size,
        color: color,
        fill: "none",
      }}
      className={className}
      fontSize="inherit"
      role="img"
      aria-label={title || `Icon: ${name}`}
      aria-hidden={ariaHidden}
    />
  );
};

export default React.memo(
  Icon,
  (prev, next) => prev.color === next.color && prev.size === next.size
);
