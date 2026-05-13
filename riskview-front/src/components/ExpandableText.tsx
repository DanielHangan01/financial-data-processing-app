import React, { useState, useRef, useEffect } from "react";
import theme from "@/styles/theme";
/*
    ExpandableText Component

    This component provides a collapsible text container, allowing users to expand or collapse 
    overflowing content. It ensures a clean UI by truncating long text and displaying a "Show More" 
    button when necessary.
    */
interface ExpandableTextProps {
  children: React.ReactNode;
  maxHeight: number;
}

export const ExpandableText: React.FC<ExpandableTextProps> = ({
  children,
  maxHeight,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showButton, setShowButton] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      setShowButton(contentRef.current.scrollHeight > maxHeight);
    }
  }, [maxHeight, children]);

  return (
    <div className="relative">
      <div
        ref={contentRef}
        style={{ maxHeight: isExpanded ? "none" : `${maxHeight}px` }}
        className="overflow-hidden transition-all duration-300 ease-in-out pr-6"
      >
        <div className="space-y-3 p-4">{children}</div>

        {!isExpanded && showButton && (
          <div
            className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent"
            aria-hidden="true"
          />
        )}
      </div>

      {showButton && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="absolute bottom-1 right-4 px-3 py-1.5 text-sm font-medium transition-colors duration-200 rounded-lg"
          style={{
            color: theme.palette.grey[400],
            backgroundColor: theme.palette.white,
          }}
        >
          {isExpanded ? "Show Less" : "Show More"}
        </button>
      )}
    </div>
  );
};
