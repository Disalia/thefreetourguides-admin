import { apiInstance } from './apis.providers';

export const getEarningsExpectedBetweenDates = async (startDate: string, endDate: string, byContentOrder: number): Promise<number> => {
  const { data } = await apiInstance.get('/stats/earningsExpected', {
    params: { startDate, endDate, byContentOrder }
  });
  return data.total;
};

export const getTotalSubtotalAndDiscountBetweenDates = async (startDate: string, endDate: string, byContentOrder: number): Promise<Record<string, unknown>> => {
  const { data } = await apiInstance.get('/stats/totals', {
    params: { startDate, endDate, byContentOrder }
  });
  return data.totals;
};

export const getTotalOrdersAndTravellersBetweenDates = async (startDate: string, endDate: string, byContentOrder: number): Promise<Record<string, unknown>> => {
  const { data } = await apiInstance.get('/stats/orders', {
    params: { startDate, endDate, byContentOrder }
  });
  return data.orders;
};

export const getFavoriteToursBetweenDates = async (startDate: string, endDate: string, byContentOrder: number): Promise<Record<string, unknown>[]> => {
  const { data } = await apiInstance.get('/stats/favTours', {
    params: { startDate, endDate, byContentOrder }
  });
  return data.favTours;
};

export const getTotalAssistancesBetweenDates = async (startDate: string, endDate: string): Promise<Record<string, unknown>> => {
  const { data } = await apiInstance.get('/stats/assistances', {
    params: { startDate, endDate }
  });
  return data.assistances;
};