// Import each SVG directly:
import asset_benchmark from "./asset_benchmark.svg";
import calendar_days from "./calendar_days.svg";
import core_equity_assets_icon from "./core_equity_assets_icon.svg";
import data_management_icon from "./data_management_icon.svg";
import explanatory_text from "./explanatory_text.svg";
import fallback from "./fallback.svg";
import file from "./file.svg";
import fixed_income_assets_icon from "./fixed_income_assets_icon.svg";
import globe from "./globe.svg";
import information_point from "./information_point.svg";
import logout from "./logout.svg";
import manage from "./manage.svg";
import next from "./next.svg";
import non_core_equity_assets_icon from "./non_core_equity_assets_icon.svg";
import risk_return from "./risk_return.svg";
import risk_return_assumptions_icon from "./risk_return_assumptions_icon.svg";
import scenario_explorer from "./scenario_explorer.svg";
import search from "./search.svg";
import update_data from "./update_data.svg";
import upload from "./upload.svg";
import vercel from "./vercel.svg";
import visibility from "./visibility.svg";
import volatility from "./volatility.svg";
import window from "./window.svg";
import React from "react";

// The keys should match the `name` prop you pass into <Icon name="..." />
export const iconsMap: Record<
  string,
  React.FunctionComponent<React.SVGProps<SVGSVGElement>>
> = {
  asset_benchmark: asset_benchmark,
  "calendar-days": calendar_days,
  coreEquityAssetsIcon: core_equity_assets_icon,
  dataManagementIcon: data_management_icon,
  explanatory_text: explanatory_text,
  fallback: fallback,
  file: file,
  fixedIncomeAssetsIcon: fixed_income_assets_icon,
  globe: globe,
  informationPoint: information_point,
  logoutIcon: logout,
  manage: manage,
  next: next,
  nonCoreEquityAssetsIcon: non_core_equity_assets_icon,
  risk_return: risk_return,
  riskReturnAssumptionsIcon: risk_return_assumptions_icon,
  scenario_explorer: scenario_explorer,
  search: search,
  update_data: update_data,
  upload: upload,
  vercel: vercel,
  visibility: visibility,
  volatility: volatility,
  window: window,
};
