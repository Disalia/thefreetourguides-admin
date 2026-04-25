import { apiInstance } from "./apis.providers";
import type { ContentOrder } from "../types/api.types";

export const getContentOrdersByQuery = async (query: Record<string, unknown>): Promise<ContentOrder[]> => {
    const { data } = await apiInstance.get('/contentOrders', { params: { ...query } });
    return data.contentOrders;
};

export const getContentOrderById = async (id: string): Promise<ContentOrder> => {
    const { data } = await apiInstance.get('/contentOrders/' + id);
    return data.contentOrder;
};

export const deleteContentOrderById = async (id: string, recalculateTotal: boolean): Promise<Record<string, unknown>> => {
    const { data } = await apiInstance.delete('/contentOrders/' + id, { params: { recalculateTotal } });
    return data.info;
};

export const getTotalUnits = async (params: Record<string, unknown>): Promise<number> => {
    console.log('getTotalUnits',  { params })
    const { data } = await apiInstance.get('/contentOrders/totalUnits', { params });
    console.log('data', data)
    return data.totalUnits;
};