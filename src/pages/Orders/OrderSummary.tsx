import { Breadcrumb, Card, Col, Input, Row, Spin } from "antd";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { formatFullDate } from "../../constants/dates";
import { getOrderInfoWithPaymentById } from "../../providers/orders.providers";
import { formatISOToDDMMYYYYHHMM, mySQLToFormat } from "../../utils/dates.utils";
import { green, orange, blue } from '@ant-design/colors';
import { getContentOrdersByQuery } from "../../providers/contentOrders.providers";
import { getAssistantContetOrderByOrderId } from "../../providers/assistantsContentOrder.providers";
import { PaymentStatusColored, PaymentStatusTexts } from "../../constants/payments";
import type { Order, PaymentData, ContentOrder as ApiContentOrder, AssistantContentOrder } from "../../types/api.types";

interface OrderData extends Order {
  OrdeName?: string;
  OrdeLastName?: string;
  OrdeEmail?: string;
  OrdePhone?: string;
  OrdePayMethod?: number;
  OrdeTotal?: number;
  OrdeSubtotal?: number;
  OrdeDiscount?: number;
  OrdeComment?: string;
  [key: string]: string | number | boolean | undefined; // Index signature for dynamic properties
}

interface PaymentInfo extends PaymentData {
  [key: string]: string | number | undefined; // Index signature for dynamic properties
}

interface Price {
  ContOrdePriceName: string;
  ContOrdePriceUnit: number;
  ContOrdeUnits: number;
  PricTourID: number;
  ContOrdeInvoiced: boolean;
  ContOrdeInvoiceNumber?: string;
}

interface ContentOrderItem {
  ContOrdeTourName: string;
  ContOrdeTime: string;
  TourID: number;
  HourTourID: string;
  prices: Price[];
  assistants: {
    AssiContFullname?: string;
    AssiContIdentification?: string;
    AssiContCountry?: string;
    AssiContCountryProvince?: string;
    AssiContAge?: string;
  }[];
}

interface ContentOrder {
  [hourTourId: string]: ContentOrderItem;
}

const styles = {
  label: {
    fontSize: 14,
    display: 'block',
  },
};

const OrderSummary = () => {
  const { ordeId } = useParams<{ ordeId?: string }>();

  const [loading, setLoading] = useState<boolean>(true);

  const [orderData, setOrderData] = useState<OrderData>({} as OrderData);

  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({} as PaymentInfo);

  const [contentOrder, setContentOrder] = useState<ContentOrder>({});

  useEffect(() => {
    const loadData = async () => {
      if (ordeId) {
        try {
          const o = await getOrderInfoWithPaymentById(ordeId);

          setOrderData(o.order as OrderData || {} as OrderData);
          setPaymentInfo(o.paymentInfo || {});

          const cO = await getContentOrdersByQuery({ ordeId });
          const aCO = await getAssistantContetOrderByOrderId(Number(ordeId));

          const orderedData = prepareOrderedContent(cO, aCO);

          setContentOrder(orderedData);
        } catch (error) {
          console.error("Error loading order summary:", error);
        }
      }
      setLoading(false);
    };
    loadData();
  }, [ordeId]);

  const prepareOrderedContent = (contentOrder: ApiContentOrder[], assistants: AssistantContentOrder[]) => {
    const newContentOrder: ContentOrder = {};

    for (let i = 0; i < contentOrder.length; i++) {
      const tour = contentOrder[i];
      if (!newContentOrder[tour.HourTourID]) {
        newContentOrder[tour.HourTourID] = {
          ContOrdeTourName: tour.ContOrdeTourName,
          ContOrdeTime: tour.ContOrdeTime,
          TourID: tour.TourID,
          HourTourID: tour.HourTourID?.toString(),
          prices: [],
          assistants: []
        };
      }

      newContentOrder[tour.HourTourID].prices.push({
        ContOrdePriceName: tour.ContOrdePriceName,
        ContOrdePriceUnit: parseFloat(String(tour.ContOrdePriceUnit)),
        ContOrdeUnits: tour.ContOrdeUnits,
        PricTourID: tour.PricTourID,
        ContOrdeInvoiced: tour.ContOrdeInvoiced === 1,
        ContOrdeInvoiceNumber: tour.ContOrdeInvoiceNumber?.toString(),
      });
    }

    for (const hourTourId in newContentOrder) {
      const tour = newContentOrder[hourTourId];
      newContentOrder[hourTourId].assistants = [];

      for (let i = 0; i < assistants.length; i++) {
        const assistant = assistants[i];
        if (assistant.TourID == tour.TourID) {
          newContentOrder[hourTourId].assistants.push({
            AssiContFullname: assistant.AssiContFullname,
            AssiContIdentification: assistant.AssiContIdentification,
            AssiContCountry: assistant.AssiContCountry,
            AssiContCountryProvince: assistant.AssiContCountryProvince,
            AssiContAge: assistant.AssiContAge?.toString(),
          });
        }
      }
    }
    return newContentOrder;
  };

  return (
    <>
      <Breadcrumb style={{ marginBottom: 10 }} items={[
        { title: 'Reservas' },
        { title: ordeId },
        { title: 'Información' }
      ]} />
      {loading
        ? <center><Spin />&nbsp;Cargando Reserva</center>
        : <Row>
          <Col md={24} lg={12} style={{ marginBottom: 10 }}>
            <Card>
              <h3 style={{ margin: 0 }}>Información General</h3>
              <label style={styles.label}>{orderData.OrdeTimestamp ? mySQLToFormat(orderData.OrdeTimestamp, formatFullDate) : ''}</label>
              <label style={styles.label}>{orderData.OrdeName} {orderData.OrdeLastName}</label>
              <a style={styles.label} target="_blank" rel="noopener noreferrer" href={`mailto:${orderData.OrdeEmail}`}>{orderData.OrdeEmail}</a>
              <a style={styles.label} target="_blank" rel="noopener noreferrer" href={`tel:${orderData.OrdePhone}`}>{orderData.OrdePhone}</a>
              <label style={styles.label}>Estado: <span style={{ color: PaymentStatusColored[orderData.OrdePaymentStatus ?? 0] }}>{PaymentStatusTexts[orderData.OrdePaymentStatus ?? 0]}</span></label>
              <label style={styles.label}>Total: {orderData.OrdeTotal}€</label>
              <label style={styles.label}>Subtotal: {orderData.OrdeSubtotal}€ {orderData.OrdeDiscount! > 0
                ? <>| {(orderData.OrdeTotal! - orderData.OrdeSubtotal!).toFixed(2)} ({orderData.OrdeDiscount}%)</> : null}
              </label>
              <label style={styles.label}>Recordardatorio Reseña:
                <span style={{ color: orderData.OrdeReviewEmailSent ? green[5] : orange[5] }}>
                  {orderData.OrdeReviewEmailSent ? ' Enviado' : ' Pendiente de enviar'}
                </span>
              </label>
              <hr />
              {paymentInfo?.PaymPaycometID || paymentInfo?.PaymPaypalID || paymentInfo?.PaymStripeID ? <>
                <h3 style={{ margin: 0 }}>Información de Pago</h3>
                {paymentInfo.PaymPaycometID
                  ? <>
                    <label style={styles.label}>Paycomet</label>
                    <label style={styles.label}>Auth Code: {paymentInfo.PaymPaycometAuthCode}</label>
                    <label style={styles.label}>IP: {paymentInfo.PaymPaycometIP}</label>
                  </>
                  : null}
                {paymentInfo.PaymPaypalID
                  ? <>
                    <label style={styles.label}>Paypal</label>
                    <label style={styles.label}>Correo Paypal: {paymentInfo.PaymPaypalEmail}</label>
                    <label style={styles.label}>Payment ID: {paymentInfo.PaymPaypalPaymentID}</label>
                    <label style={styles.label}>Payer ID: {paymentInfo.PaymPaypalPayerID}</label>
                  </>
                  : null}
                {paymentInfo.PaymStripeID
                  ? <>
                    <label style={styles.label}>Stripe</label>
                    <label style={styles.label}>Payment Intent ID: {paymentInfo.PaymStripePaymentIntentID}</label>
                    <label style={styles.label}>Status: {paymentInfo.PaymStripeStatus}</label>
                  </>
                  : null}
                <hr />
              </> : null}
              <label style={styles.label}>Comentario:</label>
              <Input.TextArea
                value={orderData.OrdeComment ?? 'Sin Cometario'}
                rows={orderData.OrdeComment ? orderData.OrdeComment.split('\n').length + 1 : 1}
              />
            </Card>
          </Col>
          <Col md={24} lg={12} style={{ marginBottom: 10 }}>
            <Card title='Contenido Reserva'>
              {Object.keys(contentOrder).map(cO => {
                const tour = contentOrder[cO];
                return (
                  <div key={'cO-' + cO}>
                    <label style={{ fontSize: 15 }}>
                      {tour.ContOrdeTourName} - {formatISOToDDMMYYYYHHMM(tour.ContOrdeTime)}
                    </label>
                    <div style={{ paddingLeft: 10 }}>
                      <label style={styles.label}>-Precios:</label>
                      <ul style={{ marginBottom: 0 }}>
                        {tour.prices.map((p, index) =>
                          <li key={index}>{p.ContOrdeUnits}x {p.ContOrdePriceName} ({p.ContOrdePriceUnit}€) |&nbsp;
                            <span style={{ color: p.ContOrdeInvoiced ? green[5] : orange[5] }}>
                              {p.ContOrdeInvoiced ? 'Facturada' : 'No Facturada'}
                              {p.ContOrdeInvoiced ? <span style={{ color: blue[7] }}> | {p.ContOrdeInvoiceNumber}</span> : null}
                            </span>
                          </li>
                        )}
                      </ul>
                      {tour.assistants.length > 0
                        ? <>
                          <label style={styles.label}>-Asistentes:</label>
                          <ol style={{ marginBottom: 0 }}>
                            {tour.assistants.map((a, index) =>
                              <li key={index}>{Object.values(a).filter(v => v != null).join(' - ')}</li>
                            )}
                          </ol>
                        </> : null
                      }
                    </div>
                    <hr />
                  </div>
                );
              })}
            </Card>
          </Col>
        </Row>
      }
    </>
  );
};

export default OrderSummary;