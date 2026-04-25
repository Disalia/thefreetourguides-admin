import axios from 'axios';
import type { AxiosInstance } from 'axios';
import { apiUrl } from '../constants/urls.constants';
import type { 
  Locale, 
  Country, 
  CountryTranslation, 
  City, 
  CityTranslation, 
  Category, 
  CategoryTranslation, 
  Provider, 
  Tour, 
  TourTranslation, 
  CategoryTour, 
  ItineraryTour, 
  ItineraryTranslation, 
  GalleryTour, 
  DateTour 
} from '../types/api.types';

// Create the API instance
export const apiInstance: AxiosInstance = axios.create({
  baseURL: apiUrl,
  headers: {
    "Authorization": localStorage.getItem("accessToken") || ""
  }
});

// Add a request interceptor to update the authorization header
apiInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle token expiration
apiInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem("accessToken");
      
      // Only redirect if we're not already on the login page
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Locale providers
export const getLocales = async (): Promise<Locale[]> => {
  const { data } = await apiInstance.get('/locales');
  return data.locales;
};

export const getLocaleById = async (locaId: number): Promise<Locale> => {
  const { data } = await apiInstance.get('/locales/' + locaId);
  return data.locale;
};

// Category providers
export const getCategories = async (): Promise<Category[]> => {
  const { data } = await apiInstance.get('/categories');
  return data.categories;
};

export const getCategoryById = async (cateId: number): Promise<Category> => {
  const { data } = await apiInstance.get('/categories/' + cateId);
  return data.category;
};

export const deleteCategoryById = async (cateId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/categories/' + cateId);
  return data.success;
};

export const getCategoryTranslationsByCategoryId = async (cateId: number): Promise<CategoryTranslation[]> => {
  const { data } = await apiInstance.get('/categories/i18n', {
    params: {
      cateId
    }
  });
  return data.categoryTranslations;
};

export const getCategoryTranslationById = async (cateTranId: number): Promise<CategoryTranslation> => {
  const { data } = await apiInstance.get('/categories/i18n/' + cateTranId);
  return data.categoryTranslation;
};

export const deleteCategoryTranslationById = async (cateTranId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/categories/i18n/' + cateTranId);
  return data.success;
};

// Provider providers
export const getProviders = async (): Promise<Provider[]> => {
  const { data } = await apiInstance.get('/providers');
  return data.providers;
};

export const getProviderById = async (provId: number): Promise<Provider> => {
  const { data } = await apiInstance.get('/providers/' + provId);
  return data.provider;
};

export const deleteProviderById = async (provId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/providers/' + provId);
  return data.success;
};

// Country providers
export const getCountries = async (): Promise<Country[]> => {
  const { data } = await apiInstance.get('/countries');
  return data.countries;
};

export const getCountryById = async (counId: number): Promise<Country> => {
  const { data } = await apiInstance.get('/countries/' + counId);
  return data.country;
};

export const getCountryTranslations = async (counId: number): Promise<CountryTranslation[]> => {
  const { data } = await apiInstance.get('/countries/i18n', {
    params: {
      counId
    }
  });
  return data.countryTranslations;
};

export const getCountryTranslationById = async (counTranId: number): Promise<CountryTranslation> => {
  const { data } = await apiInstance.get('/countries/i18n/' + counTranId);
  return data.countryTranslation;
};

export const deleteCountryTranslationById = async (counTranId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/countries/i18n/' + counTranId);
  return data.success;
};

// City providers
export const getCities = async (): Promise<City[]> => {
  const { data } = await apiInstance.get('/cities');
  return data.cities;
};

export const getCitiesWithQueries = async (params: Record<string, unknown>): Promise<City[]> => {
  const { data } = await apiInstance.get('/cities', { params });
  return data.cities;
};

export const getCityById = async (cityId: number): Promise<City> => {
  const { data } = await apiInstance.get('/cities/' + cityId);
  return data.city;
};

export const getCityTranslations = async (cityId: number): Promise<CityTranslation[]> => {
  const { data } = await apiInstance.get('/cities/i18n', {
    params: {
      cityId
    }
  });
  return data.cityTranslations;
};

export const getCityTranslationById = async (cityTranId: number): Promise<CityTranslation> => {
  const { data } = await apiInstance.get('/cities/i18n/' + cityTranId);
  return data.cityTranslation;
};

export const deleteCityTranslationById = async (cityTranId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/cities/i18n/' + cityTranId);
  return data.success;
};

// Tour providers
export const getTours = async (): Promise<Tour[]> => {
  const { data } = await apiInstance.get('/tours');
  return data.tours;
};

export const getToursWithQueries = async (params: Record<string, unknown>): Promise<Tour[]> => {
  const { data } = await apiInstance.get('/tours', { params });
  return data.tours;
};

export const getTourById = async (tourId: number): Promise<Tour> => {
  const { data } = await apiInstance.get('/tours/' + tourId);
  return data.tour;
};

export const getToursByOrdeId = async (ordeId: number): Promise<Tour[]> => {
  const { data } = await apiInstance.get('/tours', { params: { ordeId } });
  return data.tours;
};

export const getTourTranslations = async (tourId: number): Promise<TourTranslation[]> => {
  const { data } = await apiInstance.get('/tours/i18n', {
    params: {
      tourId
    }
  });
  return data.tourTranslations;
};

export const getTourTranslationById = async (tourTranId: number): Promise<TourTranslation> => {
  const { data } = await apiInstance.get('/tours/i18n/' + tourTranId);
  return data.tourTranslation;
};

export const deleteTourTranslationById = async (tourTranId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/tours/i18n/' + tourTranId);
  return data.success;
};

// Category tour providers
export const getCategoryTours = async (tourId: number): Promise<CategoryTour[]> => {
  const { data } = await apiInstance.get('/tours/categories', {
    params: {
      tourId
    }
  });
  return data.categoryTours;
};

export const getCategoryTourById = async (cateTourId: number): Promise<CategoryTour> => {
  const { data } = await apiInstance.get('/tours/categories/' + cateTourId);
  return data.categoryTour;
};

export const deleteCategoryTourById = async (cateTourId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/tours/categories/' + cateTourId);
  return data.success;
};

// Itinerary tour providers
export const getItineraryTours = async (tourId: number): Promise<ItineraryTour[]> => {
  const { data } = await apiInstance.get('/tours/itineraries', {
    params: {
      tourId
    }
  });
  return data.itineraryTours;
};

export const getItineraryTourById = async (itinTourId: number): Promise<ItineraryTour> => {
  const { data } = await apiInstance.get('/tours/itineraries/' + itinTourId);
  return data.itineraryTour;
};

export const deleteItineraryTourById = async (itinTourId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/tours/itineraries/' + itinTourId);
  return data.success;
};

// Itinerary translation providers
export const getItineraryTranslations = async (itinTourId: number): Promise<ItineraryTranslation[]> => {
  const { data } = await apiInstance.get('/tours/itineraries/i18n', {
    params: {
      itinTourId
    }
  });
  return data.itineraryTranslations;
};

export const getItineraryTranslationById = async (itinTranId: number): Promise<ItineraryTranslation> => {
  const { data } = await apiInstance.get('/tours/itineraries/i18n/' + itinTranId);
  return data.itineraryTranslation;
};

export const deleteItineraryTranslationById = async (itinTranId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/tours/itineraries/i18n/' + itinTranId);
  return data.success;
};

// Gallery tour providers
export const getGalleryTours = async (tourId: number): Promise<GalleryTour[]> => {
  const { data } = await apiInstance.get('/tours/gallery', {
    params: {
      tourId
    }
  });
  return data.galleryTours;
};

export const getGalleryTourById = async (gallTourId: number): Promise<GalleryTour> => {
  const { data } = await apiInstance.get('/tours/gallery/' + gallTourId);
  return data.galleryTour;
};

export const deleteGalleryTourById = async (gallTourId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/tours/gallery/' + gallTourId);
  return data.success;
};

// Date tour providers
export const getDateTours = async (tourId: number, start: string | undefined = undefined, end: string | undefined = undefined, limit: number = 100): Promise<DateTour[]> => {
  const { data } = await apiInstance.get('/tours/dates', {
    params: {
      tourId,
      start, end,
      limit
    }
  });
  return data.dateTours;
};

export const getDateTourById = async (dateTourId: number): Promise<DateTour> => {
  const { data } = await apiInstance.get('/tours/dates/' + dateTourId);
  return data.dateTour;
};

export const deleteDateTourById = async (dateTourId: number): Promise<boolean> => {
  const { data } = await apiInstance.delete('/tours/dates/' + dateTourId);
  return data.success;
};