import React, { useState, useEffect } from "react";
import { ExpandableText } from "./ExpandableText";
import Typography from "@mui/material/Typography";
import { fetchExplanatoryText } from "@/utils/api";
import { toast } from "react-toastify";
/*
    Data Insights Component

    This component fetches and displays explanatory insights for selected reference dates. 
    It listens for a custom event (`referenceDatesChange`) to update the selected dates 
    dynamically and retrieves corresponding insights from an API.
*/

export const DataInsights = () => {
  const [explanatoryTexts, setExplanatoryTexts] = useState<{
    [key: string]: string;
  }>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [referenceDates, setReferenceDates] = useState<string[]>([]);

  useEffect(() => {
    const handleReferenceDatesChange = (event: CustomEvent<string[]>) => {
      setReferenceDates(event.detail);
    };

    window.addEventListener(
      "referenceDatesChange",
      handleReferenceDatesChange as EventListener
    );

    return () => {
      window.removeEventListener(
        "referenceDatesChange",
        handleReferenceDatesChange as EventListener
      );
    };
  }, []);

  useEffect(() => {
    const loadExplanatoryTexts = async () => {
      try {
        setIsLoading(true);

        const textPromises = referenceDates.map(async (date) => {
          try {
            const text = await fetchExplanatoryText(date);
            return {
              date,
              text:
                text && text.trim() !== ""
                  ? text
                  : "No explanation available for this date.",
            };
          } catch (err) {
            return {
              date,
              text: "Unable to load explanation for this date. " + err,
            };
          }
        });

        const fetchedTexts = await Promise.all(textPromises);
        const textsObject = fetchedTexts.reduce(
          (acc, { date, text }) => {
            acc[date] = text;
            return acc;
          },
          {} as { [key: string]: string }
        );

        setExplanatoryTexts(textsObject);
      } catch (err) {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "An error occurred while fetching explanatory texts";

        setError(errorMessage);
        toast.error(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    if (referenceDates.length > 0) {
      loadExplanatoryTexts();
    }
  }, [referenceDates]);

  return (
    <main className="w-full">
      <Typography variant="h2" className="pb-1">
        Data Insights
      </Typography>
      <article className="bg-white rounded-lg border-[1.5px] border-[#eeeeee] border-opacity-100 w-full">
        {isLoading ? (
          <div className="p-4 text-gray-500">Loading insights...</div>
        ) : error ? (
          <div className="p-4 text-red-500">{error}</div>
        ) : (
          <ExpandableText maxHeight={55}>
            <div className="space-y-3">
              {Object.entries(explanatoryTexts).map(([date, text]) => (
                <p key={date} className="text-sm text-black leading-relaxed">
                  <span className="font-bold inline-block mr-2">{date}:</span>
                  <span>{text}</span>
                </p>
              ))}
            </div>
          </ExpandableText>
        )}
      </article>
    </main>
  );
};
