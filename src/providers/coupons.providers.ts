import { apiInstance } from "./apis.providers";
import type { Coupon } from "../types/api.types";

export const getCoupons = async (): Promise<Coupon[]> => {
    const { data } = await apiInstance.get("/coupons");
    return data.coupons;
};

export const getCouponById = async (id: string): Promise<Coupon> => {
    const { data } = await apiInstance.get("/coupons/" + id);
    return data.coupon;
};

export const createCoupon = async (data: Partial<Coupon>): Promise<Coupon> => {
    const { data: d } = await apiInstance.post("/coupons/", data);
    return d.coupon;
};

export const updateCouponById = async (id: string, data: Partial<Coupon>): Promise<Coupon> => {
    const { data: d } = await apiInstance.put("/coupons/" + id, data);
    return d.coupon;
};