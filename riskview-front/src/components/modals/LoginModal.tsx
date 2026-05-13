/**
 * LoginModal Component
 *
 * This modal allows users to log into their account by providing their email and password.
 */

import { useEffect } from "react";
import React, { useState, FormEvent } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import CustomButton from "../CustomButton";
import CustomInputField from "../CustomInputField";
import CustomModal from "../CustomModal";
import axiosInstance from "@/utils/axiosInstance";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (roles: string[], username: string) => void;
}

function isValidEmail(email: string) {
  if (!email) return false;
  const regex =
    /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
  return regex.test(email.toLowerCase());
}

const LOGIN_ERROR_TOAST_ID = "login-error";

export const LoginModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setPassword("");
      setError("");
    }
  }, [isOpen]);

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [, setError] = useState<string>("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      triggerErrorToast("Please enter a valid email address.");
      return;
    }

    try {
      const response = await axiosInstance.post("/auth/login", {
        email: email,
        password: password,
      });
      // The backend returns { access_token, token_type, role, username }
      const { access_token, roles, username } = response.data;

      // Store them in local storage (or cookies)
      localStorage.setItem("token", access_token);
      localStorage.setItem("roles", JSON.stringify(roles));
      localStorage.setItem("username", username);

      toast.success("Logged in successfully");
      // Notify parent about success
      onLoginSuccess(roles, username);
      setError("");
      onClose(); // Close the modal on successful login
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        console.log("Login error:", error.response?.data["detail"]);
        triggerErrorToast("Invalid Email Address or password");
      } else {
        throw error;
      }
    }
  };

  return (
    <>
      <CustomModal
        isOpen={isOpen}
        onClose={onClose}
        title="Log into Your Account"
        contentSx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", width: "100%" }}
        >
          <CustomInputField
            id="email"
            label="Email Address"
            type="email"
            value={email}
            sx={{ height: "50px" }} // Overrides the height to 50px>
            onChange={(e) => setEmail(e.target.value)}
          ></CustomInputField>
          <CustomInputField
            id="password"
            label="Password"
            value={password}
            type="password"
            sx={{ height: "50px" }}
            onChange={(e) => setPassword(e.target.value)}
          ></CustomInputField>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              width: "100%",
              marginTop: "0px",
            }}
          >
            <CustomButton
              buttonStyle="blueSolid"
              type="submit"
              title="Submit"
              sx={{ margin: "8px 0px" }}
            >
              Sign&nbsp;in
            </CustomButton>
          </div>
        </form>
      </CustomModal>
    </>
  );
};

export default LoginModal;

// Helper function to trigger or update the error toast
const triggerErrorToast = (message: string) => {
  if (toast.isActive(LOGIN_ERROR_TOAST_ID)) {
    toast.update(LOGIN_ERROR_TOAST_ID, {
      render: message,
      autoClose: 5000,
    });
  } else {
    toast.error(message, {
      toastId: LOGIN_ERROR_TOAST_ID,
    });
  }
};
