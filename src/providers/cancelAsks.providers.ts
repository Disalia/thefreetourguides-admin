import { apiInstance } from "./apis.providers";
import type { CancelAsk } from "../types/api.types";

export const getCancelAsks = async (): Promise<CancelAsk[]> => {
    const { data } = await apiInstance.get('/cancelAsks');
    return data.cancelAsks;
};

export const getCancelAskById = async (id: string): Promise<CancelAsk[]> => {
    const { data } = await apiInstance.get('/cancelAsks/' + id);
    return data.cancelAsks;
};

export const acceptCancelAsk = async (id: string): Promise<CancelAsk> => {
    const { data } = await apiInstance.post('/cancelAsks/accept/' + id);
    return data.cancelAsks;
};

export const notAcceptCancelAsk = async (id: string): Promise<CancelAsk> => {
    const { data } = await apiInstance.post('/cancelAsks/notAccept/' + id);
    return data.cancelAsks;
};