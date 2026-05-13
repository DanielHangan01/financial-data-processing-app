import { Row } from "@/components/Table";
import { AxiosError } from "axios";
import axiosInstance from "./axiosInstance";
import { toast } from "react-toastify";
import {
  FixedIncomeParams,
  RegionFixedIncomeParams,
} from "@/components/scenario-explorer/FixedIncomeParameters";
import {
  EquityParams,
  RegionEquityParams,
} from "@/components/scenario-explorer/EquityParameters";

/**
 * GET /api/reference-dates
 * Returns the reference dates available.
 */
export const fetchReferenceDates = async (page: string): Promise<string[]> => {
  try {
    const response = await axiosInstance.get("/api/reference-dates", {
      params: {
        page: page,
      },
    });
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

/**
 * Risk Return page
 * GET /api/risk-retur
 * Returns the risk-return table for the given reference date and time horizon.
 */
export const fetchRiskReturnTable = async (
  referenceDate: string,
  timeHorizon: number = 10
): Promise<Row[]> => {
  try {
    const response = await axiosInstance.get("/api/risk-return", {
      params: {
        reference_date: referenceDate,
        time_horizon: timeHorizon,
      },
    });
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error, "fetchRiskReturnTable");
    throw error;
  }
};

/**
 * Non Core Equity page
 * GET /api/non-core-equity-return
 * Returns the non core equity table for the given reference date and time horizon.
 */
export const fetchNonCoreEquityTable = async (
  referenceDate: string,
  timeHorizon: number = 10
): Promise<Row[]> => {
  try {
    const response = await axiosInstance.get("/api/non-core-equity-return", {
      params: {
        reference_date: referenceDate,
        time_horizon: timeHorizon,
      },
    });
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error, "fetchNonCoreEquityTable");
    throw error;
  }
};

/**
 * Core Equity page
 * GET /api/core-equity-return
 * Returns the core equity table for the given reference date and time horizon.
 */
export const fetchCoreEquityTable = async (
  referenceDate: string,
  timeHorizon: number = 10
): Promise<Row[]> => {
  try {
    const response = await axiosInstance.get("/api/core-equity-return", {
      params: {
        reference_date: referenceDate,
        time_horizon: timeHorizon,
      },
    });
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error, "fetchCoreEquityTable");
    throw error;
  }
};

/**
 * GET /api/reference-date/explanatory-text
 * Returns the explanatory text for the given reference date.
 */
export const fetchExplanatoryText = async (
  referenceDate: string
): Promise<string> => {
  try {
    const response = await axiosInstance.get(
      "/api/reference-date/explanatory-text",
      {
        params: {
          reference_date: referenceDate,
        },
      }
    );
    // Extract explanatory_text from the response data
    return response.data.explanatory_text;
  } catch (error: unknown) {
    handleAxiosError(error, "fetchExplanatoryText");
    throw error;
  }
};

/**
 * Fixed income page
 * GET /api/fixed-income-return
 * Returns the fixed income table for the given reference date and time horizon.
 */
export const fetchFixedIncome = async (
  referenceDate: string,
  timeHorizon: number = 10
): Promise<Row[]> => {
  try {
    const response = await axiosInstance.get("/api/fixed-income-return", {
      params: {
        reference_date: referenceDate,
        time_horizon: timeHorizon,
      },
    });
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error, "fetchFixedIncome");
    throw error;
  }
};

/**
 * Scenario Explorer page
 * GET /api/equity-parameters?reference_date=xxx&region=yyy
 * Returns the default or currently saved equity parameters
 * for the given reference date & region.
 */
export async function fetchEquityParameters(
  referenceDate: string,
  region: string
): Promise<EquityParams> {
  try {
    const response = await axiosInstance.get("/api/equity-parameters", {
      params: {
        reference_date: referenceDate,
        region,
      },
    });
    return response.data; // shape: { dividendYield, bondYield, ... }
  } catch (error) {
    handleAxiosError(error, "fetchEquityParameters");
    throw error;
  }
}

/**
 * Scenario Explorer page
 * GET /api/fixed-income-parameters?reference_date=xxx&region=yyy&term_view=zzz
 * Returns the default or saved fixed income parameters
 * for the given reference date, region, and term view.
 */
export async function fetchFixedIncomeParameters(
  referenceDate: string,
  region: string
): Promise<FixedIncomeParams> {
  try {
    const response = await axiosInstance.get("/api/fixed-income-parameters", {
      params: {
        reference_date: referenceDate,
        region,
      },
    });
    return response.data; // shape: { termView, values: [...] }
  } catch (error) {
    handleAxiosError(error, "fetchFixedIncomeParameters");
    throw error;
  }
}

/**
 * Scenario Explorer page
 * POST /api/calculate-equity-table
 * Receives a list of region equity parameters and returns calculated table rows.
 */
export const calculateEquityTable = async (
  regions: RegionEquityParams[]
): Promise<{ rows: Row[] }> => {
  try {
    const response = await axiosInstance.post("/api/calculate-equity-table", {
      regions,
    });
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error, "calculateEquityTable");
    throw error;
  }
};

/**
 * Scenario Explorer page
 * POST /api/calculate-fixed-income-table
 * Receives a list of region fixed income parameters and returns calculated table rows.
 */
export async function calculateFixedIncomeTable(
  regions: RegionFixedIncomeParams[]
): Promise<{ rows: Row[] }> {
  try {
    const response = await axiosInstance.post(
      "/api/calculate-fixed-income-table",
      {
        regions,
      }
    );
    return response.data;
  } catch (error) {
    handleAxiosError(error, "calculateFixedIncomeTable");
    throw error;
  }
}

/**
 * Core Equity page
 * GET /api/core-equity-evolution
 * Returns the core equity value evolution for the given reference date.
 */
export const fetchCoreEquityValueEvolution = async (
  referenceDate: string
): Promise<Row[]> => {
  try {
    const response = await axiosInstance.get("/api/core-equity-evolution", {
      params: {
        reference_date: referenceDate,
      },
    });
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error(`API responded with an error for ${referenceDate}:`, {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

/**
 * Non Core Equity page
 * GET /api/non-core-equity-value-evolution
 * Returns the non core equity value evolution for the given reference date.
 */
export const fetchNonCoreEquityValueEvolution = async (
  referenceDate: string
): Promise<Row[]> => {
  try {
    const response = await axiosInstance.get(
      "/api/non-core-equity-value-evolution",
      {
        params: {
          reference_date: referenceDate,
        },
      }
    );
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error(`API responded with an error for ${referenceDate}:`, {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

/**
 * Fixed Income page
 * GET /api/fixed-income-value-evolution
 * Returns the fixed income value evolution for the given reference date.
 */
export const fetchFixedIncomeValueEvolution = async (
  referenceDate: string
): Promise<Row[]> => {
  try {
    const response = await axiosInstance.get(
      "/api/fixed-income-value-evolution",
      {
        params: {
          reference_date: referenceDate,
        },
      }
    );
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error(`API responded with an error for ${referenceDate}:`, {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

/**
 * Data Management page
 * POST /api/upload/endpoint
 * Uploads the given data to the specified endpoint.
 */
export const handleUpload = async (
  endpoint: string,
  method: string,
  uploadData: FormData | Record<string, unknown>,
  onSuccess: () => void
) => {
  try {
    const config: {
      headers: Record<string, string>;
      maxContentLength: number;
      maxBodyLength: number;
      responseType?: "json" | "text" | "blob" | "arraybuffer";
    } = {
      headers:
        uploadData instanceof FormData
          ? {
              "Content-Type": "multipart/form-data",
              Accept: "application/json, text/plain",
            }
          : {
              "Content-Type": "application/json",
            },
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      responseType: "text",
    };

    // Extract `reference_date` and `currency` from FormData and add them as query parameters
    let url = endpoint;
    if (uploadData instanceof FormData) {
      const referenceDate = uploadData.get("reference_date");
      const currency = uploadData.get("currency");

      if (referenceDate || currency) {
        const queryParams = new URLSearchParams();
        if (referenceDate) {
          uploadData.delete("reference_date");
          queryParams.append("reference_date", referenceDate.toString());
        }
        if (currency) {
          uploadData.delete("currency");
          queryParams.append("currency", currency.toString());
        }
        url = `${endpoint}?${queryParams.toString()}`;
      }
    }

    const response = await axiosInstance({
      method,
      url,
      data: uploadData,
      ...config,
      validateStatus: null,
    });

    if (response.status >= 200 && response.status < 300) {
      onSuccess?.();
    } else {
      let errorMessage = "Upload failed";
      const responseData = response.data;

      if (typeof responseData === "string") {
        errorMessage = responseData;
      } else if (responseData?.detail) {
        errorMessage = Array.isArray(responseData.detail)
          ? responseData.detail[0].msg
          : responseData.detail;
      }
      throw new Error(errorMessage);
    }
  } catch (error) {
    if (error instanceof AxiosError) {
      let errorMessage = "Upload failed";
      if (error.response?.data) {
        if (typeof error.response.data === "string") {
          errorMessage = error.response.data;
        } else if (Array.isArray(error.response.data.detail)) {
          errorMessage = error.response.data.detail[0].msg;
        } else if (typeof error.response.data.detail === "string") {
          errorMessage = error.response.data.detail;
        }
      }
      toast.error(errorMessage);
    } else if (error instanceof Error) {
      toast.error(error.message);
    } else {
      toast.error("Upload failed");
    }
  }
};

export interface UpdateHistoryEntry {
  type: string;
  reference: string | null;
  user: string;
  date: string;
}

/**
 * Data Management page
 * GET /api/update-history
 * Returns the update history.
 */
export const fetchUpdateHistory = async (): Promise<UpdateHistoryEntry[]> => {
  try {
    const response = await axiosInstance.get("/api/update-history");
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error fetching update history:", error.message);
    }
    throw error;
  }
};

function handleAxiosError(error: unknown, context: string) {
  if (error instanceof AxiosError && error.response) {
    console.error(`API responded with an error [${context}]:`, {
      status: error.response.status,
      data: error.response.data,
    });
  } else if (error instanceof AxiosError && error.request) {
    console.error(`No response received [${context}]:`, error.request);
  } else if (error instanceof Error) {
    console.error(
      `Error setting up the API request [${context}]:`,
      error.message
    );
  }
}

export const fetchCustomAssetUniverse = async (): Promise<
  { id: number; name: string }[]
> => {
  try {
    const response = await axiosInstance.get("/api/custom-asset-universe");
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const createCustomAssetUniverse = async (
  name: string,
  assets: number[]
): Promise<string> => {
  try {
    const response = await axiosInstance.post("/api/custom-asset-universe", {
      name,
      assets,
    });
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const updateCustomAssetUniverse = async (
  assetUniverseId: number,
  assets: number[],
  name: string
): Promise<string> => {
  try {
    const response = await axiosInstance.put(
      `/api/custom-asset-universe/${assetUniverseId}`,
      {
        name,
        assets,
      }
    );
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const deleteCustomAssetUniverse = async (
  assetUniverseId: number
): Promise<string> => {
  try {
    const response = await axiosInstance.delete(
      `/api/custom-asset-universe/${assetUniverseId}`
    );
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const fetchOneAssetUniverse = async (
  assetUniverseId: number
): Promise<Array<{ asset_id: number; asset_name: string }>> => {
  try {
    const response = await axiosInstance.get(
      `/api/custom-asset-universe/${assetUniverseId}`
    );
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const fetchAssets = async (): Promise<
  { id: number; name: string; currency: string }[]
> => {
  try {
    const response = await axiosInstance.get("/assets");
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const fetchAssetVisibility = async (): Promise<
  { id: number; name: string; currency: string; visible: boolean }[]
> => {
  try {
    const response = await axiosInstance.get("api/assets/visibility");
    return response.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const updateAssetVisibility = async (
  data: Array<{ asset_id: number; visible: boolean }>
): Promise<void> => {
  try {
    await axiosInstance.post("/api/assets/visibility", data);
  } catch (error: unknown) {
    if (error instanceof AxiosError && error.response) {
      console.error("API responded with an error:", {
        status: error.response.status,
        data: error.response.data,
      });
    } else if (error instanceof AxiosError && error.request) {
      console.error("No response received from the API:", error.request);
    } else if (error instanceof Error) {
      console.error("Error setting up the API request:", error.message);
    }
    throw error;
  }
};

export const validateToken = async (): Promise<{
  sub: string;
  exp: number;
  roles: ("poweruser" | "maintainer")[];
}> => {
  try {
    const response = await axiosInstance.get("/auth/validate-token");
    return response.data;
  } catch (error: unknown) {
    handleAxiosError(error, "validateToken");
    throw error;
  }
};

export const exportData = async (
  endpoint: string,
  params: Record<string, string>,
  filename: string,
  needsReturnType: boolean
) => {
  try {
    const response = await axiosInstance.get(endpoint, {
      params: needsReturnType ? { ...params, return_type: "xlsx" } : params,
      responseType: "blob",
    });

    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    handleAxiosError(error, "exportData");
    throw error;
  }
};
