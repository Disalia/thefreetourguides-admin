import { apiInstance } from "./apis.providers";
import type { Review } from "../types/api.types";

export const getAllReviews = async (): Promise<Review[]> => {
    const { data } = await apiInstance.get('/reviews');
    return data.reviews;
};

export const getReviewsWithQueries = async (queries: Record<string, unknown>): Promise<Review[]> => {
    const { data } = await apiInstance.get('/reviews', { params: queries });
    return data.reviews;
};


export const getReviewById = async (id: string): Promise<Review> => {
    const { data } = await apiInstance.get('/reviews/' + id);
    return data.review;
};

export const createReview = async (info: Partial<Review>): Promise<unknown> => {
    const { data } = await apiInstance.post('/reviews/', info);
    return data;
};

export const updateReviewById = async (id: string, info: Partial<Review>): Promise<unknown> => {
    const { data } = await apiInstance.put('/reviews/' + id, info);
    return data;
};


export const deleteReviewById = async (id: string): Promise<unknown> => {
    const { data } = await apiInstance.delete('/reviews/' + id);
    return data.info;
};