import { apiInstance } from "./apis.providers";
import type { AssistantContentOrder } from "../types/api.types";

export const createAssistantContentOrder = async (data: Partial<AssistantContentOrder>): Promise<AssistantContentOrder> => {
    const { data: d } = await apiInstance.post("/assistantsContentOrder/", data);
    return d.assistantContentOrder;
};

export const getAssistantContentOrderById = async (id: number): Promise<AssistantContentOrder> => {
    const { data } = await apiInstance.get("/assistantsContentOrder/" + id);
    return data.assistantContentOrder;
};

export const getAssistantContetOrderByOrderId = async (ordeId: number): Promise<AssistantContentOrder[]> => {
    const { data } = await apiInstance.get("/assistantsContentOrder", { params: { ordeId } });
    return data.assistantsContentOrder;
};

export const getAssistantContetOrderByOrdeIdAndTourId = async (ordeId: number, tourId: number): Promise<AssistantContentOrder[]> => {
    const { data } = await apiInstance.get("/assistantsContentOrder", { params: { ordeId, tourId } });
    return data.assistantsContentOrder;
};

export const updateAssistantContentOrder = async (id: number, data: Partial<AssistantContentOrder>): Promise<AssistantContentOrder> => {
    const { data: d } = await apiInstance.put("/assistantsContentOrder/" + id, data);
    return d;
};

export const deleteAssistantContentOrder = async (id: number): Promise<void> => {
    await apiInstance.delete("/assistantsContentOrder/" + id);
};