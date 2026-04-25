import { apiInstance } from "./apis.providers";
import type { UserRole } from "../types/api.types";

export const createUserRole = async (userRole: Partial<UserRole>): Promise<UserRole> => {
    const { data } = await apiInstance.post("/userRoles", userRole);
    return data.user;
};

export const getUserRolesByUserId = async (userId: number): Promise<UserRole[]> => {
    const { data } = await apiInstance.get('/userRoles', { params: { userId } });
    return data.userRoles;
};

export const getUserRoleById = async (userRoleId: number): Promise<UserRole> => {
    const { data } = await apiInstance.get(`/userRoles/${userRoleId}`);
    return data.userRole;
};

export const updateUserRole = async (userRoleId: number, userRole: Partial<UserRole>): Promise<UserRole> => {
    const { data } = await apiInstance.put(`/userRoles/${userRoleId}`, userRole);
    return data.userRole;
};

export const deleteUserRole = async (userRoleId: number): Promise<string> => {
    const { data } = await apiInstance.delete(`/userRoles/${userRoleId}`);
    return data.message;
};