import { apiInstance } from "./apis.providers";
import type { UserProvider } from "../types/api.types";

export const createUserProvider = async (userProvider: Partial<UserProvider>): Promise<UserProvider> => {
    const { data } = await apiInstance.post("/userProviders", userProvider);
    return data.user;
};

export const getUserProvidersByUserId = async (userId: number): Promise<UserProvider[]> => {
    const { data } = await apiInstance.get('/userProviders', { params: { userId } });
    return data.userProviders;
};

export const getUserProviderById = async (userProvId: number): Promise<UserProvider> => {
    const { data } = await apiInstance.get(`/userProviders/${userProvId}`);
    return data.userProvider;
};

export const updateUserProvider = async (userProvId: number, userProvider: Partial<UserProvider>): Promise<UserProvider> => {
    const { data } = await apiInstance.put(`/userProviders/${userProvId}`, userProvider);
    return data.userProvider;
};

export const deleteUserProvider = async (userProvId: number): Promise<string> => {
    const { data } = await apiInstance.delete(`/userProviders/${userProvId}`);
    return data.message;
};