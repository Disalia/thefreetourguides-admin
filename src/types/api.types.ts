// Locale types
export interface Locale {
  LocaID: number;
  LocaName: string;
  LocaCode: string;
}

// Country types
export interface Country {
  CounID: number;
  CounName: string;
  CounCode: string;
  CounTimezone: string;
}

export interface CountryTranslation {
  CounTranID: number;
  CounID: number;
  LocaID: number;
  CounTranName: string;
  locales: {
    LocaName: string;
    LocaI18nCode: string;
  }
}

// City types
export interface City {
  CityID: number;
  CityName: string;
  CounID: number;
  CityLatitude: number;
  CityLongitude: number;
  CityOrderPos: number;
  CitySlug: string;
  CityMainPhoto: string;
  CityBigPhoto: string;
  CityI18nCode: string;
  CityTimezone: string;
  countries?: {
    CounName: string;
  }
}

export interface CityTranslation {
  CityTranID: number;
  CityID: number;
  LocaID: number;
  CityTranName: string;
  CityTranMainPage: boolean;
  CityTranHook: string;
  CityTranI18nCode: string;
  locales?: {
    LocaName: string;
    LocaI18nCode: string;
  }
}

// Category types
export interface Category {
  CateID: number;
  CateName: string;
  CateIcon: string;
  CateColor: string;
}

export interface CategoryTranslation {
  CateTranID: number;
  CateID: number;
  LocaID: number;
  CateTranName: string;
}

// Provider types
export interface Provider {
  ProvID: number;
  ProvName: string;
  ProvEmail: string;
  ProvPhone: string;
  ProvCommission: number;
  ProvFTCommission: number;
  ProvIsEnabled: boolean;
  LocaID?: number; // Optional field that may be included in some API responses
}

// Tour types
export interface Tour {
  TourID: number;
  ProvID: number;
  TourName: string;
  TourDuration: number;
  TourMinPeople: number;
  TourMaxPeople: number;
  TourMeetingPoint: string;
  TourMeetingPointLat: number;
  TourMeetingPointLng: number;
  TourIsPrivate: boolean;
  TourEnabled: boolean;
  // Extended fields that are in the actual API response
  TourOrderPos?: number;
  TourSlug?: string;
  TourMainPhoto?: string;
  TourBigPhoto?: string;
  TourDirection?: string;
  TourLat?: string;
  TourLng?: string;
  TourIsEnabled?: boolean | null;
  TourCloseMinsBefore?: number;
  TourAskAssistantInfo?: boolean;
  TourType?: number;
  CityID?: number;
  AskTourID?: number | null;
  cities?: {
    CityID: number;
    CityOrderPos: number;
    CityName: string;
    CitySlug: string;
    CityMainPhoto: string;
    CityBigPhoto: string;
    CityIsEnabled?: boolean | null;
    CityTimezone: string;
    CounID: number;
  };
}

export interface TourTranslation {
  TourTranID: number;
  TourID: number;
  LocaID: number;
  TourTranName: string;
  TourTranSmallDesc: string;
  TourTranDesc: string;
  TourTranDetails: string;
  TourTranItinerary: string;
  TourTranMainPage: boolean;
  locales: {
    LocaName: string;
    LocaI18nCode: string;
  };
}

export interface CategoryTour {
  CateTourID: number;
  TourID: number;
  CateID: number;
  categories?: {
    CateName: string;
  }
}

export interface ItineraryTour {
  ItinTourID: number;
  TourID: number;
  ItinTourName: string;
  ItinTourHour: string;
}

export interface ItineraryTranslation {
  ItinTranID: number;
  ItinTourID: number;
  LocaID: number;
  ItinTranName: string;
  ItinTranDesc: string;
  locales: {
    LocaName: string;
    LocaI18nCode: string;
  }
}

export interface GalleryTour {
  GallTourID: number;
  TourID: number;
  GallTourPhoto: string;
  GallTourUrl: string;
  GallTourOrder: number;
}

export interface DateTour {
  DateTourID: number;
  TourID: number;
  DateTour: string;
  DateTourHasta?: string;
  ProvID?: number;
  LocaID?: number;
  HourTourAvailable?: string;
}

// User types
export interface User {
  UserID: number;
  UserFirstName: string;
  UserLastName: string;
  UserEmail: string;
  UserPhone: string;
}

// User Affiliate types
export interface UserAffiliate {
  UserAffiID: number;
  UserID: number;
  AffiID: number;
  affiliates?: {
    AffiName: string;
    AffiCode: string;
  }
}

// User Provider types
export interface UserProvider {
  UserProvID: number;
  UserID: number;
  ProvID: number;
  providers?: {
    ProvName: string;
  }
}

// User Role types
export interface UserRole {
  UserRoleID: number;
  UserID: number;
  RoleID: number;
  ProvID?: number;
  ProvName?: string;
  RoleName?: string;
  roles?: {
    RoleName: string;
  }
}

// Role types
export interface Role {
  RoleID: number;
  RoleName: string;
}

// Order types
export interface Order {
  OrdeID: number;
  UserID: number;
  OrdeTimestamp: string;
  OrdePaymentStatus: number;
  OrdeReviewEmailSent: boolean;
}

// Content order types
export interface ContentOrder {
  ContOrdeID: number;
  ContOrdePriceName: string;
  ContOrdeTourName: string;
  ContOrdeTime: string;
  ContOrdePriceUnit: string;
  ContOrdeUnits: number;
  ContOrdeShowed: number;
  OrdeID: number;
  TourID: number;
  PricTourID: number;
  ContOrdeReminderSent: number;
  ContOrdeIsCanceled: number | null;
  ContOrdeInvoiced: number;
  ContOrdeInvoiceNumber: string | null;
  ContOrdeIsChecked: number;
  OrdeTotal: string;
  OrdeEmail: string;
  OrdeName: string;
  OrdeLastName: string;
  OrdePhone: string;
  OrdePayMethod: number;
  OrdeTimestamp: string;
  OrdePaymentStatus: number;
  OrdeSubtotal: string;
  OrdeDiscount: string | null;
  AffiID: number | null;
  CoupID: number | null;
  OrdeReviewEmailSent: number;
  OrdeComment: string | null;
  TourName: string;
  TourSlug: string;
  TourMainPhoto: string;
  TourBigPhoto: string;
  TourDuration: number;
  TourDirection: string;
  TourLat: string;
  TourLng: string;
  TourIsEnabled: boolean | null;
  CityID: number;
  TourOrderPos: number;
  TourCloseMinsBefore: number;
  TourAskAssistantInfo: number | null;
  AskTourID: number | null;
  TourType: number;
  PricTourName: string;
  PricTour: string;
  PricTourReference: number;
  HourTourID: number;
  HourTour: string;
  HourTourRollCalled: number;
  HourTourAvailable: number;
  DateTourID: number;
  LocaID: number;
  ProvID: number;
  ProvName: string;
  ProvEmail: string;
  ProvPhone: string;
  ProvCommission: string;
  ProvIsEnabled: number;
  ProvFTCommission: string;
  LocaName: string;
  LocaI18nCode: string;
}

// Hour Tour types
export interface HourTour {
  HourTourID: number;
  HourTour: string;
  HourTourRollCalled: number;
  HourTourAvailable: number;
  DateTourID: number;
  LocaID: number;
  ProvID: number;
  LocaName: string;
  LocaI18nCode: string;
  ProvName: string;
  available: string;
}

// Price Tour types
export interface PriceTour {
  PricTourID: number;
  PricTourName: string;
  PricTour: string;
  PricTourReference: boolean;
  HourTourID: number;
  hour_tours: {
    HourTourID: number;
    HourTour: string;
    HourTourRollCalled: boolean;
    HourTourAvailable: number;
    DateTourID: number;
    LocaID: number;
    ProvID: number;
  };
  content_orders: {
    ContOrdeID: number;
    ContOrdePriceName: string;
    ContOrdeTourName: string;
    ContOrdeTime: string;
    ContOrdePriceUnit: string;
    ContOrdeUnits: number;
    ContOrdeShowed: number;
    ContOrdeReminderSent: boolean;
    ContOrdeInvoiced: number;
    ContOrdeInvoiceNumber: string | null;
    ContOrdeIsChecked: boolean;
    OrdeID: number;
    TourID: number;
    PricTourID: number;
  }[];
  available: number;
}

// Provider Tour types
export interface ProviderTour {
  ProvTourID: number;
  ProvID: number;
  TourID: number;
  ProvTourCommission: number;
  ProvTourEnabled: boolean;
  tours?: {
    TourName: string
  }
}

// Payment types
export interface Payment {
  id: number;
  orderId: number;
  method: number;
  amount: number;
  status: number;
  transactionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentData {
  OrdeID?: number;
  orderId?: number;
  method?: number;
  amount?: number;
  status?: string;
  transactionId?: string;
  createdAt?: string;
  updatedAt?: string;
  PaymPaypalEmail?: string;
  PaymPaypalPaymentID?: string;
  PaymPaypalPayerID?: string;
  PaymPaycometAuthCode?: string;
  PaymPaycometIP?: string;
  PaymStripePaymentIntentID?: string;
  PaymStripeStatus?: string;
  [key: string]: string | number | undefined; // Index signature for dynamic properties
}

// Coupon types
export interface Coupon {
  CoupID: number;
  CoupCode: string;
  CoupName: string;
  CoupDiscount: number;
  CoupOneUse: boolean;
  CoupExpires: string;
  CoupIsAffiliate: boolean;
  AffiID?: number;
  total?: number;
}

// Affiliate types
export interface Affiliate {
  AffiID: number;
  AffiName: string;
  AffiCode: string;
  AffiCommission: number;
  AffiFTCommission: number;
  AffiEnabled: boolean;
}

export interface GetAffiliates {
  UserAffiID: number;
  AffiID: number;
  UserID: number;
  AffiName?: string;
  AffiCode?: string;
  affiliates?: {
    AffiID: number;
    AffiName: string;
    AffiCode: string;
    AffiCommission: number;
    AffiFTCommission: number;
    AffiEnabled: boolean;
  }
}

// Comission types
export interface Comission {
  id: number;
  affiliateId: number;
  orderId: number;
  amount: number;
  date: string;
  status: number;
}

// Cancel Ask types
export interface CancelAsk {
  CancAskID: number;
  OrdeID: number;
  OrdeName: string;
  OrdeEmail: string;
  OrdePhone: string;
  OrdeLastName: string;
  ContOrdeID: number;
  TourID: number;
  TourName: string;
  LocaID: number;
  LocaName: string;
  DateTourID: number;
  DateTourDate: string;
  HourTourID: number;
  HourTourTime: string;
  ContOrdeAdults: number;
  ContOrdeChildren: number;
  ContOrdeBabies: number;
  ContOrdePriceUnit: number;
  CancAskText: string;
  CancAskStatus: number;
  CancAskDate: string;
  CancAskUpdate: string;
  CancAskTimestamp: string;
  CancAskHour: string;
  ContOrdeTourName: string;
  totalVisitors: number;
  OrdeTotal: number;
  OrdeSubtotal: number;
  OrdeDiscount: number;
}

// Review types
export interface Review {
  ReviTourID: number;
  ReviTourName: string;
  ReviTourEmail: string;
  ReviTourMark: number;
  ReviTourText: string;
  ReviTourApproved: boolean;
  ReviTourDate: string;
  TourID: number;
  tours: {
    TourName: string;
  };
}

// Assistant Content Order types
export interface AssistantContentOrder {
  AssiContID: number;
  OrdeID: number;
  TourID: number;
  TourName: string;
  AssiContFullname?: string;
  AssiContIdentification?: string;
  AssiContCountry?: string;
  AssiContCountryProvince?: string;
  AssiContAge?: number;
  tours?: {
    TourName: string;
  }
}

// Authentication types
export interface LoginResponse {
  token: string;
}

export interface VerifyTokenResponse {
  user: User;
  roleId: number;
  provId: number;
}