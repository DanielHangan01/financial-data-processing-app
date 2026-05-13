import axios from "axios";
import { toast } from "react-toastify";

const apiUrl = process.env.NEXT_PUBLIC_API_URL;
if (!apiUrl) {
  toast.error("NEXT_PUBLIC_API_URL is not defined in the .env file");
  console.error("NEXT_PUBLIC_API_URL is not defined in the .env file");
}

export const axiosInstance = axios.create({
  baseURL: apiUrl,
});

const isBrowser = typeof window !== "undefined";

axiosInstance.interceptors.request.use(
  (config) => {
    if (!isBrowser) {
      return config;
    }

    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;
