"use client";
/*
    Sidebar Component

    The `Sidebar` component is a vertical navigation panel that provides users with easy access to various pages in the application. It includes both public pages that are always accessible and controlled pages that require specific user roles (like "maintainer" or "poweruser"). 
*/

import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import React, { useState, useEffect } from "react";
import logo from "../../public/media/RiskViewLogo.png";
import loginIcon from "../../public/media/LoginIcon.png";
import LoginModal from "./modals/LoginModal";
import Icon from "./Icon";
import { Box, Button, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

interface SidebarButtonProps {
  text: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  style?: React.CSSProperties;
  isActive?: boolean;
  sx?: React.CSSProperties;
}

const SidebarButton: React.FC<SidebarButtonProps> = ({
  text,
  icon,
  onClick,
  isActive = false,
  sx = {},
}) => {
  const theme = useTheme();
  return (
    <Button
      onClick={onClick}
      startIcon={icon} // Automatically handles icon placement
      variant="text"
      disableRipple
      sx={{
        justifyContent: "flex-start",
        padding: theme.spacing(2),
        paddingLeft: theme.spacing(3),
        borderRadius: "0px 8px 8px 0px",
        backgroundColor: isActive ? theme.palette.blue2[900] : "transparent",
        "&:hover": {
          backgroundColor: theme.palette.blue2[900],
          "& .MuiTypography-root": {
            fontWeight: "bold",
          },
        },
        textTransform: "none", // Preserve text case
        ...sx,
      }}
    >
      <Typography
        variant="h2"
        sx={{
          color: theme.palette.text.secondary,
          fontWeight: isActive ? "bold" : "normal",
        }}
      >
        {text}
      </Typography>
    </Button>
  );
};

// Public pages (visible whether logged in or not)
const defaultNavigationItems = [
  {
    text: "Risk Return Assumptions",
    path: "/risk-return-assumptions",
    name: "riskReturnAssumptionsIcon",
    access: [],
  },
  {
    text: "Fixed Income Assets",
    path: "/fixed-income-assets",
    name: "fixedIncomeAssetsIcon",
    access: [],
  },
  {
    text: "Core Equity Assets",
    path: "/core-equity-assets",
    name: "coreEquityAssetsIcon",
    access: [],
  },
  {
    text: "Non-Core Equity Assets",
    path: "/non-core-equity-assets",
    name: "nonCoreEquityAssetsIcon",
    access: [],
  },
];

// Pages that require a specific role
const controlledNavigationItems = [
  {
    text: "Scenario Explorer",
    path: "/scenario-explorer",
    name: "scenario_explorer",
    access: ["poweruser"],
  },
  {
    text: "Data Management",
    path: "/data-management",
    name: "dataManagementIcon",
    access: ["maintainer"],
  },
];

// Type guard to ensure only valid roles are used
const isValidUserRole = (role: string): role is "maintainer" | "poweruser" => {
  return role === "maintainer" || role === "poweruser";
};

const Sidebar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [activeButton, setActiveButton] = useState<string>(pathname);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Track if user is logged in & their roles
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRoles, setUserRoles] = useState<("maintainer" | "poweruser")[]>(
    []
  );
  const [username, setUsername] = useState<string>("User"); // New state for username

  useEffect(() => {
    // Check for existing token/roles/username in localStorage
    const token = localStorage.getItem("token");
    const roles = localStorage.getItem("roles");
    const storedUsername = localStorage.getItem("username");
    if (token && roles && storedUsername) {
      const parsedRoles = JSON.parse(roles);
      handleLoginSuccess(parsedRoles, storedUsername);
    }
  }, []);

  // Redirect "/" to "/risk-return-assumptions"
  useEffect(() => {
    if (pathname === "/") {
      router.push("/risk-return-assumptions");
    } else {
      setActiveButton(pathname);
    }
  }, [pathname, router]);

  const handleNavigation = (path: string) => {
    setActiveButton(path);
    router.push(path);
  };

  const handleLoginSuccess = (roles: string[], username: string) => {
    const validRoles = roles.filter(isValidUserRole);
    if (validRoles.length > 0) {
      setIsLoggedIn(true);
      setUserRoles(validRoles);
      setUsername(username);
    } else {
      console.error("Invalid user role:", roles);
    }
  };

  const theme = useTheme();

  return (
    <div className="z-10 flex flex-col flex-shrink-0 bg-primaryBlue text-white py-9 h-full shadow-lg justify-between w-[280px]">
      {/* Logo Styling */}
      <Box sx={{ paddingLeft: "25px" }}>
        <Image
          className="self-start cursor-pointer"
          src={logo}
          alt="RiskView Logo"
          width={172}
          height={47}
          onClick={() => handleNavigation("/risk-return-assumptions")}
        />
      </Box>

      {/* Navigation List */}
      <ul className="flex flex-col py-12 space-y-4">
        {/* Always show default items */}
        {defaultNavigationItems.map((item) => (
          <SidebarButton
            key={item.path}
            text={item.text}
            icon={<Icon name={item.name} size={24} />}
            onClick={() => handleNavigation(item.path)}
            isActive={activeButton === item.path}
          />
        ))}

        {/* Only show controlled items if logged in (and userRoles passes access filter) */}
        {isLoggedIn &&
          controlledNavigationItems
            .filter((item) =>
              item.access.some(
                (requiredRole) =>
                  isValidUserRole(requiredRole) &&
                  userRoles.includes(requiredRole)
              )
            )
            .map((item) => (
              <SidebarButton
                key={item.path}
                text={item.text}
                icon={<Icon name={item.name} size={24} />}
                onClick={() => handleNavigation(item.path)}
                isActive={activeButton === item.path}
              />
            ))}
      </ul>

      {/* User Info and Logout/Login Button */}
      <div className="mt-auto mb-5 flex flex-col items-center">
        {isLoggedIn ? (
          <>
            {/* User Info Box */}
            <div
              className="bg-secondaryBlue py-3 rounded-md"
              style={{
                backgroundColor: theme.palette.blue2[900],
                width: "252px",
                textAlign: "left",
                padding: "12px 15px",
                marginBottom: "19px",
              }}
            >
              <Typography
                variant="h2"
                sx={{
                  fontWeight: "bold",
                  color: theme.palette.text.secondary,
                }}
              >
                {username}
              </Typography>
              <Typography
                variant="h2"
                sx={{ color: theme.palette.text.secondary }}
              >
                {userRoles.join(", ")} {/* Display roles */}
              </Typography>
            </div>

            {/* Logout Button */}
            <SidebarButton
              text="Logout"
              icon={
                <Image
                  src={loginIcon}
                  alt="Logout Icon"
                  width={20}
                  height={20}
                />
              }
              onClick={() => {
                // clear storage
                localStorage.removeItem("token");
                localStorage.removeItem("roles");
                localStorage.removeItem("username");
                setIsLoggedIn(false);
                setUserRoles([]);
                setUsername("");
                router.push("/");
              }}
              sx={{
                padding: theme.spacing(1.5, 3),
                borderRadius: "8px 8px",
                backgroundColor: "transparent",
              }}
            />
          </>
        ) : (
          /* Login Button */
          <SidebarButton
            text="Login"
            icon={
              <Image src={loginIcon} alt="Login Icon" width={20} height={20} />
            }
            onClick={() => setIsModalOpen(true)}
            sx={{
              padding: theme.spacing(1.5, 3),
              borderRadius: "8px 8px",
              backgroundColor: "transparent",
            }}
          />
        )}
      </div>

      {/* Login Modal */}
      <LoginModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </div>
  );
};

export default Sidebar;
