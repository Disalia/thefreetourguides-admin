import { apiInstance } from "./apis.providers";
import type { Affiliate, GetAffiliates } from "../types/api.types";

export const getAffiliates = async (): Promise<GetAffiliates[] | Affiliate[]> => {
    const { data } = await apiInstance.get("/affiliates");
    return data.affiliates;
};

export const getAffiliateById = async (id: string): Promise<Affiliate> => {
    const { data } = await apiInstance.get("/affiliates/" + id);
    return data.affiliate;
};

export const createAffiliate = async (data: Partial<Affiliate>): Promise<Affiliate> => {
    const { data: d } = await apiInstance.post("/affiliates/", data);
    return d.affiliate;
};

export const updateAffiliateById = async (id: string, data: Partial<Affiliate>): Promise<Affiliate> => {
    const { data: d } = await apiInstance.put("/affiliates/" + id, data);
    return d.affiliate;
};

interface ComissionData {
    // Definir a estrutura dos dados de comissão conforme a API
    [key: string]: unknown; // Index signature for dynamic properties
}

export const getGeneratedComissions = (affiId: number, startDate: string, endDate: string): Promise<ComissionData> => {
    return apiInstance.get(`/affiliates/${affiId}/comissions`, {
        params: { startDate, endDate }
    }).then(response => response.data);
};