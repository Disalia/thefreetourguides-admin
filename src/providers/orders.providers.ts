import { apiInstance } from "./apis.providers";
import type { Order, Payment, PaymentData } from "../types/api.types";
import type { OrderData, ContentOrder, InfoAssistants } from "../pages/Orders/OrderDynamic/types";

interface CreateDynamicOrderPayload {
  orderData: OrderData;
  contentOrder: ContentOrder[];
  assistants: InfoAssistants;
}

export const getOrdersWithQuery = async (params: Record<string, unknown>): Promise<Order[]> => {
    const { data } = await apiInstance.get('/orders', { params });
    return data.orders;
};

export const getOrderById = async (id: string): Promise<Order> => {
    const { data } = await apiInstance.get('/orders/' + id);
    return data.order;
};

export const getOrderInfoWithPaymentById = async (id: string): Promise<{ order: Order; paymentInfo: PaymentData }> => {
    const { data } = await apiInstance.get(`/orders/${id}/payment`);
    return data;
};

export const createPaymentOrder = async (id: string, dataPayment: Partial<Payment>): Promise<Record<string, unknown>> => {
    const { data } = await apiInstance.post(`/orders/${id}/payment`, dataPayment);
    return data;
};

export const createDynamicOrder = async (data: CreateDynamicOrderPayload): Promise<Order> => {
    const { data: d } = await apiInstance.post('/orders/dynamic', data);
    return d.order;
};

export const updatePaymentOrder = async (id: string, dataPayment: Partial<Payment>): Promise<Record<string, unknown>> => {
    const { data } = await apiInstance.put(`/orders/${id}/payment`, dataPayment);
    return data;
};

export const reSendEmailByOrdeId = async (to: string, id: string, resendProvider = true): Promise<Record<string, unknown>> => {
    const { data } = await apiInstance.post(`/orders/${id}/reSendEmail`, { to, resendProvider });
    return data;
};