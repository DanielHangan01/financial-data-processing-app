"use client";
/**
 * Tabs Component
 *
 * This component renders a tabbed navigation interface, where each tab is clickable and allows the display
 * of its associated content. It accepts a list of `Tab` components as children, and the active tab is highlighted
 * with a border. It also provides an optional callback (`onTabChange`) that is triggered when the active tab changes.
 */

import theme from "@/styles/theme";
import React, { useState } from "react";

interface TabProps {
  label: string;
  children: React.ReactNode;
}

interface TabsProps {
  children: React.ReactElement<TabProps>[];
  onTabChange?: (tabName: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ children, onTabChange }) => {
  const [activeTab, setActiveTab] = useState<string>(children[0].props.label);

  const handleClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    newActiveTab: string
  ) => {
    e.preventDefault();
    setActiveTab(newActiveTab);
    onTabChange?.(newActiveTab);
  };

  return (
    <div className="w-full mt-4 pb-5">
      <div
        className="flex gap-4 w-full"
        style={{ borderColor: theme.palette.grey[300] }}
      >
        {children.map((child) => (
          <button
            key={child.props.label}
            className="font-brand text-left py-2"
            style={{ color: theme.palette.text.primary }}
            onClick={(e) => handleClick(e, child.props.label)}
          >
            <span
              className={`${
                activeTab === child.props.label
                  ? "border-b-4 border-[#13A0D3]"
                  : ""
              } pb-2 px-1 whitespace-nowrap`}
            >
              {child.props.label}
            </span>
          </button>
        ))}
      </div>
      <hr
        className=" border-t-2"
        style={{ borderColor: theme.palette.grey[300] }}
      />
      <div className="py-4 w-full">
        {children.map((child) => {
          if (child.props.label === activeTab) {
            return (
              <div key={child.props.label} className="space-y-6">
                {child.props.children}
              </div>
            );
          }
          return null;
        })}
      </div>
    </div>
  );
};

const Tab: React.FC<TabProps> = ({ children }) => {
  return (
    <>
      <div>{children}</div>
    </>
  );
};

export { Tabs, Tab };
