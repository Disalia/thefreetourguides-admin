export interface OrderData {
  OrdeReviewEmailSent?: boolean;
  sendReminders?: boolean;
  OrdeTimestamp?: string | Date;
  OrdeName?: string;
  OrdeLastName?: string;
  OrdeEmail?: string;
  OrdePhone?: string;
  OrdeComment?: string;
  OrdePayMethod?: number;
  OrdePaymentStatus?: number;
  OrdeTotal?: number;
  OrdeSubtotal?: number;
  OrdeDiscount?: number;
  [key: string]: string | number | boolean | Date | undefined; // Index signature for dynamic properties
}

export interface ContentOrder {
  id?: string;
  TourAskAssistantInfo?: boolean | number;
  HourTourID?: number;
  ContOrdeUnits?: number;
  TourName?: string;
  AskTourFullname?: boolean;
  AskTourIdentification?: boolean;
  AskTourCountry?: boolean;
  AskTourCountryProvince?: boolean;
  AskTourAge?: boolean;
  TourID?: number;
  TourSlug?: string;
  TourMainPhoto?: string;
  TourBigPhoto?: string;
  TourDuration?: number;
  TourDirection?: string;
  TourLat?: number;
  TourLng?: number;
  TourIsEnabled?: boolean | null;
  CityID?: number;
  TourOrderPos?: number;
  TourCloseMinsBefore?: number;
  TourType?: number;
  CityName?: string;
  CitySlug?: string;
  CityMainPhoto?: string;
  CityBigPhoto?: string;
  CityIsEnabled?: boolean | null;
  CounID?: number;
  CityOrderPos?: number;
  CityTimezone?: string;
  PricTourID?: number;
  PricTourName?: string;
  PricTour?: number;
  PricTourReference?: number;
  available?: number;
  HourTour?: string;
  HourTourRollCalled?: boolean | null;
  HourTourAvailable?: number;
  DateTourID?: number;
  LocaID?: number;
  ProvID?: number;
  LocaName?: string;
  LocaI18nCode?: string;
  ProvName?: string;
  DateTour?: string;
  [key: string]: string | number | boolean | null | undefined; // Index signature for dynamic properties
}

export interface InfoAssistants {
  [key: string]: {
    [key: string]: {
      [key: string]: string;
    } | undefined;
  } | undefined;
}