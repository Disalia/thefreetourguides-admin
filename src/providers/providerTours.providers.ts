import { apiInstance } from "./apis.providers";
import type { ProviderTour } from "../types/api.types";

export const createProviderTour = async (providerTour: Partial<ProviderTour>): Promise<ProviderTour> => {
    const { data } = await apiInstance.post('/providerTours', providerTour);
    return data.providerTour;
};

export const getProviderToursByProvId = async (provId: boolean | number, params: Record<string, unknown> = {}): Promise<ProviderTour[]> => {
    const { data } = await apiInstance.get('/providerTours', { params: { provId, ...params } });
    return data.providerTours;
};

export const updateProviderTour = async (provTourId: string, providerTour: Partial<ProviderTour>): Promise<ProviderTour> => {
    const { data } = await apiInstance.put(`/providerTours/${provTourId}`, providerTour);
    return data.providerTour;
};

export const deleteProviderTour = async (provTourId: string): Promise<Record<string, unknown>> => {
    const { data } = await apiInstance.delete(`/providerTours/${provTourId}`);
    return data.providerTour;
};