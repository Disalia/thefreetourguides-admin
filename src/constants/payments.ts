import { red, orange, green, blue } from '@ant-design/colors';

export const PaymentMethods = {
    NOT_SPECIFIED_METHOD: -1,
    FREE_METHOD: 0,
    PAYPAL_METHOD: 1,
    PAYCOMET_METHOD: 2,
    TRIPADVISOR_METHOD: 3,
    GURUWALK_METHOD: 4,
    FREETOUR_METHOD: 5,
    TELEPHONE_METHOD: 6,
    OFFICE_METHOD: 7,
    YOORNEY_METHOD: 8,
    GETYOURGUIDE_METHOD: 9,
    BUENDIA_METHOD: 10,
    STRIPE_METHOD: 11,
}

export const PaymentMethodsTexts = {
    [PaymentMethods.NOT_SPECIFIED_METHOD]: 'Método no especificado',
    [PaymentMethods.FREE_METHOD]: 'Gratis',
    [PaymentMethods.PAYPAL_METHOD]: 'Paypal',
    [PaymentMethods.PAYCOMET_METHOD]: 'Paycomet',
    [PaymentMethods.TRIPADVISOR_METHOD]: 'TripAdvisor',
    [PaymentMethods.GURUWALK_METHOD]: 'GuruWalk',
    [PaymentMethods.FREETOUR_METHOD]: 'FreeTour.com',
    [PaymentMethods.TELEPHONE_METHOD]: 'Reserva Telefónica',
    [PaymentMethods.OFFICE_METHOD]: 'Oficina',
    [PaymentMethods.YOORNEY_METHOD]: 'Yoorney',
    [PaymentMethods.GETYOURGUIDE_METHOD]: 'GetYourGuide',
    [PaymentMethods.BUENDIA_METHOD]: 'Buendia',
    [PaymentMethods.STRIPE_METHOD]: 'Stripe',
}

export const PaymentStatus = {
    CANCELED: -1,
    NOT_PAYED_NOT_CONFIRMED: 0,
    PAYED_AND_CONFIRMED: 1,
    PAYED_AND_NOT_CONFIRMED: 2,
}

export const PaymentStatusTexts = {
    [PaymentStatus.CANCELED]: "Cancelado",
    [PaymentStatus.NOT_PAYED_NOT_CONFIRMED]: "No pagado ni confirmado",
    [PaymentStatus.PAYED_AND_CONFIRMED]: "Pagado y confirmado",
    [PaymentStatus.PAYED_AND_NOT_CONFIRMED]: "Confirmado, no pagado",
}

export const PaymentStatusColored = {
    [PaymentStatus.CANCELED]: red[5],
    [PaymentStatus.NOT_PAYED_NOT_CONFIRMED]: orange[5],
    [PaymentStatus.PAYED_AND_CONFIRMED]: green[5],
    [PaymentStatus.PAYED_AND_NOT_CONFIRMED]: blue[5],
}