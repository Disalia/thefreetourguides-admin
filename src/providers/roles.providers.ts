import { apiInstance } from "./apis.providers";
import type { Role } from "../types/api.types";

export const getRoles = async (): Promise<Role[]> => {
    const { data } = await apiInstance.get("/roles");
    return data.roles;
};