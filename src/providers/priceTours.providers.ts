import { apiInstance } from "./apis.providers";
import type { PriceTour } from "../types/api.types";

export const getPriceTours = async (hourTourId: string): Promise<PriceTour[]> => {
    const { data } = await apiInstance.get('/tours/prices', {
        params: {
            hourTourId
        }
    });
    return data.priceTours;
};


export const getPriceTourById = async (priceTourId: string): Promise<PriceTour> => {
    const { data } = await apiInstance.get('/tours/prices/' + priceTourId);
    return data.priceTour;
};

export const deletePriceTourById = async (priceTourId: string): Promise<boolean> => {
    const { data } = await apiInstance.delete('/tours/prices/' + priceTourId);
    return data.success;
};