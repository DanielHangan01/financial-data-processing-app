"use client";
import React from "react";
import "../../styles/globals.css";

const ScenarioExplorerLayout = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return <div className="h-screen pb-10">{children}</div>;
};

export default ScenarioExplorerLayout;
