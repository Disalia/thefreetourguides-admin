import { apiInstance } from "./apis.providers";
import type { LoginResponse, VerifyTokenResponse } from "../types/api.types";
import type { AxiosError } from "axios";

export const loginUser = async (email: string, password: string, roleInfo: Record<string, unknown> = {}): Promise<string> => {
  const { data } = await apiInstance.post<LoginResponse>("/auth/login", { email, password, ...roleInfo });
  return data.token;
};

export const verifyToken = async (): Promise<VerifyTokenResponse> => {
  const { data } = await apiInstance.get<VerifyTokenResponse>("/auth/verify");
  return data;
};

export const deleteActualSession = async (): Promise<string> => {
  try {
    const { data } = await apiInstance.delete("/auth/actualSession");
    return data.message;
  } catch (error) {
    // If we get a 401 error, it means the token is already invalid
    // In this case, we can ignore the error and proceed with logout
    if ((error as AxiosError).response?.status === 401) {
      return "Session already expired";
    }
    // Re-throw other errors
    throw error;
  }
};

export const deleteAllSessions = async (userId: number): Promise<string> => {
  const { data } = await apiInstance.delete(`/auth/${userId}/sessions`);
  return data.message;
};