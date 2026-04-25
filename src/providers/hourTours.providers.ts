import { apiInstance } from "./apis.providers";
import type { HourTour } from "../types/api.types";
import type { Dayjs } from "dayjs";

export interface GetHourTours {
  HourTourID: number;
  HourTour: string;
  HourTourRollCalled: string | null;
  HourTourAvailable: number;
  DateTourID: number;
  LocaID: number;
  ProvID: number;
  LocaName: string;
  LocaI18nCode: string;
  ProvName: string;
  available: string;
  DateTour?: Date | string;
}

export interface HourTourById {
  HourTourID: number;
  HourTour: string | Dayjs;
  HourTourRollCalled: number;
  HourTourAvailable: number;
  DateTourID: number;
  LocaID: number;
  ProvID: number;
  used: string;
}

interface GetHourTourByIdResponse {
  success: boolean;
  hourTour: HourTourById;
}

export const getHourTours = async (dateTourId: string): Promise<GetHourTours[]> => {
    const { data } = await apiInstance.get<{ success: boolean; hourTours: GetHourTours[] }>('/tours/hours', {
        params: {
            dateTourId
        }
    });
    return data.hourTours;
};

export const getHourTourById = async (hourTourId: string): Promise<HourTourById> => {
    const { data } = await apiInstance.get<GetHourTourByIdResponse>('/tours/hours/' + hourTourId);
    return data.hourTour;
};

export const getHourToursByDate = async (dateTourId: string): Promise<GetHourTours[]> => {
    const { data } = await apiInstance.get('/tours/hours', {
        params: {
            dateTourId
        }
    });
    return data.hourTours;
};

export const getHourToursByQueries = async (params: Record<string, unknown>): Promise<GetHourTours[]> => {
    const { data } = await apiInstance.get('/tours/hours', {
        params
    });
    return data.hourTours;
};

export const updateHourTourById = async (hourTourId: string, data: Partial<HourTour>): Promise<HourTour> => {
    const { data: d } = await apiInstance.put('/tours/hours/' + hourTourId, data);
    return d;
};

export const deleteHourTourById = async (hourTourId: string): Promise<boolean> => {
    const { data } = await apiInstance.delete('/tours/hours/' + hourTourId);
    return data.success;
};