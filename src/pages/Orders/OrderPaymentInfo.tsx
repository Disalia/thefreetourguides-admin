import { SaveOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Card, Col, Input, App, Row } from "antd";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { PaymentMethods, PaymentMethodsTexts } from "../../constants/payments";
import { createPaymentOrder, getOrderInfoWithPaymentById, updatePaymentOrder } from "../../providers/orders.providers";
import type { Payment, PaymentData } from "../../types/api.types"

interface OrderData {
  OrdeID?: number;
  OrdeName?: string;
  OrdePayMethod?: number;
}

interface DataFormEntry {
  name: string;
  placeholder: string;
}

const dataForm: { [key: number]: DataFormEntry[] } = {
  [PaymentMethods.PAYPAL_METHOD]: [
    { name: "PaymPaypalEmail", placeholder: "Correo Electrónico" },
    { name: "PaymPaypalPaymentID", placeholder: "Payment ID / ID de Pago" },
    { name: "PaymPaypalPayerID", placeholder: "Payer ID / ID de Comprador" }
  ],
  [PaymentMethods.PAYCOMET_METHOD]: [
    { name: "PaymPaycometAuthCode", placeholder: "Auth Code Paycomet" },
    { name: "PaymPaycometIP", placeholder: "IP Pago" }
  ],
  [PaymentMethods.STRIPE_METHOD]: [
    { name: "PaymStripePaymentIntentID", placeholder: "Payment Intent ID" },
    { name: "PaymStripeStatus", placeholder: "Status" }
  ]
};

const OrderPaymentInfo = () => {
  const {message} = App.useApp();
  const { ordeId } = useParams<{ ordeId?: string }>();
  const [paymentData, setPaymentData] = useState<PaymentData>({});
  const [orderData, setOrderData] = useState<OrderData>({ OrdeName: 'Cargando...' });
  const [loadingPaymentData, setLoadingPaymentData] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      if (ordeId) {
        try {
          const { order: o, paymentInfo: pI } = await getOrderInfoWithPaymentById(ordeId);
          setOrderData(o);

          if (pI) {
            setPaymentData(pI as PaymentData);
          }
        } catch (error) {
          console.error("Error loading order payment info:", error);
        }
      }
      setLoadingPaymentData(false);
    };
    loadData();
  }, [ordeId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setPaymentData({ ...paymentData, [e.target.name]: e.target.value });

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingPaymentData(true);
    try {
      if (ordeId) {
        if (paymentData.OrdeID !== undefined) {
          // Convert PaymentData to Partial<Payment>
          const paymentToUpdate: Partial<Payment> = {
            id: paymentData.OrdeID,
            orderId: paymentData.orderId,
            method: paymentData.method,
            amount: paymentData.amount,
            status: paymentData.status ? parseInt(paymentData.status, 10) : undefined,
            transactionId: paymentData.transactionId,
            createdAt: paymentData.createdAt,
            updatedAt: paymentData.updatedAt
          };
          await updatePaymentOrder(ordeId, paymentToUpdate);
          message.success("Información de Pago Editada");
        } else {
          // Convert PaymentData to Partial<Payment>
          const paymentToCreate: Partial<Payment> = {
            orderId: parseInt(ordeId, 10),
            method: orderData.OrdePayMethod
          };
          await createPaymentOrder(ordeId, paymentToCreate);
          message.success("Información de Pago Agregada");
        }
      }
    } catch (err: unknown) { // Type assertion for error
      if (err instanceof Error) {
        message.error(err.message);
      } else {
        message.error("An unknown error occurred");
      }
    }
    setLoadingPaymentData(false);
  };

  return (
    orderData.OrdeID != undefined
      ? (
        orderData.OrdePayMethod == PaymentMethods.PAYCOMET_METHOD
        || orderData.OrdePayMethod == PaymentMethods.PAYPAL_METHOD
        || orderData.OrdePayMethod == PaymentMethods.STRIPE_METHOD
      )
        ? <>
          <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
            { title: 'Orden' },
            { title: orderData.OrdeName },
            { title: 'Información de Pago' }
          ]} />
          <Row>
            <Col xxl={8} xl={12} lg={16} md={24}>
              <Card title={PaymentMethodsTexts[orderData.OrdePayMethod ?? 0]}>
                <form onSubmit={sendForm}>
                  {orderData.OrdeID != undefined && orderData.OrdePayMethod
                    ? dataForm[orderData.OrdePayMethod].map(inp =>
                      <Input key={inp.name} placeholder={inp.placeholder} onChange={handleChange} name={inp.name}
                        value={paymentData[inp.name]} style={{ marginBottom: 10 }} />
                    )
                    : null
                  }
                  <Button type="primary" htmlType='submit' style={{ float: 'right' }}
                    loading={loadingPaymentData}
                  ><SaveOutlined />Guardar Datos</Button>
                </form>
              </Card>
            </Col>
          </Row>
        </>
        : <h2>Este tipo de pago no tiene información extra.</h2>
      : <></>
  );
};

export default OrderPaymentInfo;