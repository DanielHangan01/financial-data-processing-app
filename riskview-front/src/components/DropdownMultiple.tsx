"use client";

import React, { useEffect, useRef, useState } from "react";
import { fetchReferenceDates } from "@/utils/api";
import CustomDropdown, { DesignVariant } from "./CustomDropdown";
import { useTheme } from "@mui/material/styles";
/*
    DropdownMultiple Component

    This component provides a multi-select dropdown for choosing reference dates.
    It fetches available reference dates from an API and allows users to select multiple dates.
    The selection is persisted and can be pre-populated from props.
*/

interface DropdownMultipleProps {
  pageName: string;
  onDatesChange?: (dates: string[]) => void;
  preSelectedReferenceDates?: string[];
  titleSize?: "sm" | "lg";
}

const DropdownMultiple: React.FC<DropdownMultipleProps> = ({
  pageName,
  onDatesChange,
  preSelectedReferenceDates,
  titleSize = "sm",
}) => {
  const [referenceDates, setReferenceDates] = useState<string[]>([]);
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const initialSelectionMade = useRef(false); // Track if the initial selection has been made

  // Refs to store latest prop values
  const onDatesChangeRef = useRef(onDatesChange);
  const preSelectedRef = useRef(preSelectedReferenceDates);

  // Update refs when props change
  useEffect(() => {
    onDatesChangeRef.current = onDatesChange;
  }, [onDatesChange]);

  useEffect(() => {
    preSelectedRef.current = preSelectedReferenceDates;
  }, [preSelectedReferenceDates]);

  useEffect(() => {
    const fetchDates = async () => {
      try {
        const dates = await fetchReferenceDates(pageName);
        if (dates.length > 0) {
          const sortedDates = dates.sort(
            (a, b) => new Date(b).getTime() - new Date(a).getTime()
          );
          setReferenceDates(sortedDates);
          if (
            !initialSelectionMade.current &&
            preSelectedRef.current &&
            preSelectedRef.current.length > 0
          ) {
            setSelectedDates(preSelectedRef.current);
            if (onDatesChangeRef.current)
              onDatesChangeRef.current(preSelectedRef.current);
            initialSelectionMade.current = true;
          } else if (!initialSelectionMade.current) {
            setSelectedDates([dates[0]]); // Set the first date as selected by default
            if (onDatesChangeRef.current) {
              onDatesChangeRef.current([dates[0]]); // Notify parent component of the change
            }
            initialSelectionMade.current = true; // Mark the initial selection as made
          }
        } else {
          console.log("No reference dates available.");
        }
      } catch (error) {
        console.log("Error fetching reference dates:", error);
        setReferenceDates([]);
      }
    };

    fetchDates();
  }, [pageName]);

  const handleChange = (newSelectedDates: string | string[]) => {
    if (Array.isArray(newSelectedDates)) {
      if (newSelectedDates.length === 0) {
        return; // Prevent removing the last selected date
      }
      setSelectedDates(newSelectedDates);
      if (onDatesChangeRef.current) {
        onDatesChangeRef.current(newSelectedDates);
      }
    }
  };

  const theme = useTheme();

  const designVariant =
    titleSize === "lg" ? DesignVariant.BlackBig : DesignVariant.BlackSmall;

  return (
    <div>
      <CustomDropdown
        options={referenceDates}
        value={selectedDates}
        onChange={handleChange}
        allowEmptySelection={false}
        multiple
        label="Reference Dates"
        designVariant={designVariant} // Use outlined style
        sx={{
          width: "200px", // Adjust width as needed
          backgroundColor: theme.palette.white,
        }}
        defaultValue="Select Dates"
      />
    </div>
  );
};

export default React.memo(DropdownMultiple);
