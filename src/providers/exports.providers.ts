import { apiInstance } from "./apis.providers";

export const createOrderExport = async (
    startDate: string,
    endDate: string,
    tourType: string | undefined,
    paymethods: string[],
    paymentStatus: string[],
    providers: string[],
    alreadyInvoiced: number[],
    markAsInvoiced: boolean,
    invoiceNumber: string,
    showed: boolean,
    byContentOrder: boolean
): Promise<string> => {
    const { data: d } = await apiInstance.post("/exports/orders/", {
        startDate,
        endDate,
        tourType: tourType !== undefined ? tourType : undefined,
        paymethods: paymethods.length > 0 ? paymethods : undefined,
        paymentStatus: paymentStatus.length > 0 ? paymentStatus : undefined,
        providers: providers.length > 0 ? providers : undefined,
        alreadyInvoiced: alreadyInvoiced.length > 0 ? alreadyInvoiced : undefined,
        markAsInvoiced,
        invoiceNumber,
        showed,
        byContentOrder
    });
    return d.base64;
};

export const createOrderExportOfProvider = async (
    startDate: string,
    endDate: string,
    tourType: string,
    showed: boolean
): Promise<string> => {
    const { data: d } = await apiInstance.post("/exports/orders/", {
        startDate,
        endDate,
        tourType,
        showed
    });
    return d.base64;
};