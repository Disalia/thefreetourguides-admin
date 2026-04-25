import { Card, Col, Row } from "antd";
import { formatOnlyDate } from "../../../constants/dates";
import { PaymentMethodsTexts, PaymentStatusTexts } from "../../../constants/payments";
import { mySQLToFormat } from "../../../utils/dates.utils";
import type { ContentOrder, InfoAssistants } from "./types";

interface OrderDataExtended {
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
  OrdeTimestamp?: Date | string;
  [key: string]: string | number | boolean | Date | undefined; // Index signature for dynamic properties
}

const ODSummary = ({ contentsOrder, infoAssistants, orderData }: { contentsOrder: ContentOrder[]; infoAssistants: InfoAssistants; orderData: OrderDataExtended }) => {
  return (
    <Row>
      <Col md={24} style={{ marginBottom: 10 }}>
        <Card>
          <h3>Contenido</h3>
          {contentsOrder.map(cO => {
            return (
              <div key={'cO-' + cO.id}>
                <label style={{ fontSize: 15 }}>
                  - {typeof cO.TourName === 'string' ? cO.TourName : ''} - {typeof cO.DateTour === 'string' ? mySQLToFormat(cO.DateTour, formatOnlyDate) : ''} {typeof cO.HourTour === 'string' ? cO.HourTour.substring(11, 16) : cO.HourTour} - {typeof cO.ContOrdeUnits === 'number' ? cO.ContOrdeUnits : 0}x {typeof cO.PricTourName === 'string' ? cO.PricTourName : ''} ({typeof cO.PricTour === 'number' ? cO.PricTour : 0}€)
                </label>
              </div>
            );
          })}
          <hr />
          <h3 style={{ marginBottom: 0 }}>Asistentes</h3>
          {Object.keys(infoAssistants).map(iA => {
            const hourTourId = parseInt(iA);
            const contentOrder = contentsOrder.find(cO => cO.HourTourID == hourTourId);
            return (
              <div key={'iA-' + iA}>
                <label style={{ fontSize: 15 }}>
                  - {typeof contentOrder?.TourName === 'string' ? contentOrder?.TourName : ''} - {typeof contentOrder?.DateTour === 'string' ? mySQLToFormat(contentOrder?.DateTour, formatOnlyDate) : ''} {typeof contentOrder?.HourTour === 'string' ? contentOrder?.HourTour.substr(0, 5) : contentOrder?.HourTour}
                </label>
                <ul>
                  {typeof infoAssistants[hourTourId] === 'object' && infoAssistants[hourTourId] !== null ? Object.values(infoAssistants[hourTourId]).map((iAValue, index) =>
                    <li key={index}>{typeof iAValue === 'object' && iAValue !== null ? Object.values(iAValue).filter(v => v != null).join(' - ') : ''}</li>
                  ) : []}
                </ul>
              </div>
            );
          })}
          <hr />
          <h3 style={{ marginBottom: 0 }}>Información</h3>
          <Row>
            <Col md={24} lg={12}>
              <LabelInfo>{orderData.OrdeName} {orderData.OrdeLastName}</LabelInfo>
              <LabelInfo>{orderData.OrdeEmail ?? 'Sin Correo Electrónico'}</LabelInfo>
              <LabelInfo>{orderData.OrdePhone ?? 'Sin Número'}</LabelInfo>
              <LabelInfo>{orderData.OrdeReviewEmailSent ? 'Ya enviada Reseña' : 'Enviar Reseña'}</LabelInfo>
              <LabelInfo>{orderData.sendReminders ? 'Ya enviada Recordatorios' : 'Enviar Recordatorios'}</LabelInfo>
              <LabelInfo>{orderData.OrdeComment ?? 'Sin Comentario'}</LabelInfo>
            </Col>
            <Col md={24} lg={12}>
              <LabelInfo>Método de Pago: {PaymentMethodsTexts[orderData.OrdePayMethod ?? 0]}</LabelInfo>
              <LabelInfo>Estado de Pago: {PaymentStatusTexts[orderData.OrdePaymentStatus ?? 0]}</LabelInfo>
              <LabelInfo>Total: {orderData.OrdeTotal}€</LabelInfo>
              <LabelInfo>Subtotal: {orderData.OrdeSubtotal}€</LabelInfo>
              <LabelInfo>Descuento: {orderData.OrdeDiscount || 0}%</LabelInfo>
              <LabelInfo>Fecha de Pago: {orderData.OrdeTimestamp ? (typeof orderData.OrdeTimestamp === 'string' ? mySQLToFormat(orderData.OrdeTimestamp, formatOnlyDate) : mySQLToFormat(orderData.OrdeTimestamp.toISOString(), formatOnlyDate)) : ''}</LabelInfo>
            </Col>
          </Row>
        </Card>
      </Col>
    </Row>
  );
};

interface LabelInfoProps {
  children: React.ReactNode;
}

const LabelInfo = ({ children }: LabelInfoProps) => <label style={{ fontSize: 15, display: 'block' }}>{children}</label>;

export default ODSummary;