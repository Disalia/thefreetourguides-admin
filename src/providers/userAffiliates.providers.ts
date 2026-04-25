import { apiInstance } from "./apis.providers";
import type { UserAffiliate } from "../types/api.types";

export const createUserAffiliate = async (userAffiliate: Partial<UserAffiliate>): Promise<UserAffiliate> => {
    const { data } = await apiInstance.post("/userAffiliates", userAffiliate);
    return data.user;
};

export const getUserAffiliatesByUserId = async (userId: number): Promise<UserAffiliate[]> => {
    const { data } = await apiInstance.get('/userAffiliates', { params: { userId } });
    return data.userAffiliates;
};

export const getUserAffiliateById = async (userAffiId: number): Promise<UserAffiliate> => {
    const { data } = await apiInstance.get(`/userAffiliates/${userAffiId}`);
    return data.userAffiliate;
};

export const updateUserAffiliate = async (userAffiId: number, userAffiliate: Partial<UserAffiliate>): Promise<UserAffiliate> => {
    const { data } = await apiInstance.put(`/userAffiliates/${userAffiId}`, userAffiliate);
    return data.userAffiliate;
};

export const deleteUserAffiliate = async (userAffiId: number): Promise<string> => {
    const { data } = await apiInstance.delete(`/userAffiliates/${userAffiId}`);
    return data.message;
};