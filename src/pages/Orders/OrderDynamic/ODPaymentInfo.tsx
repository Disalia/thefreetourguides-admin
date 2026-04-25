import { EuroOutlined, PercentageOutlined } from "@ant-design/icons";
import { Card, Col, Input, Row, Switch } from "antd";
import { useEffect, useState } from "react";
import OTSelect from "../../../components/common/OTSelect";
import { PaymentMethods, PaymentMethodsTexts, PaymentStatus, PaymentStatusTexts } from "../../../constants/payments";
import type { ContentOrder, OrderData } from "./types";

const ODPaymentInfo = ({ contentsOrder, setContentsOrder, orderData, setOrderData }: { contentsOrder: ContentOrder[]; setContentsOrder: React.Dispatch<React.SetStateAction<ContentOrder[]>>; orderData: OrderData; setOrderData: React.Dispatch<React.SetStateAction<OrderData>> }) => {
  const [reload, setReload] = useState<boolean>(false);

  useEffect(() => setReload(true), [contentsOrder]);

  useEffect(() => {
    if (reload) {
      const total = contentsOrder.reduce((total, co) => total + ((typeof co.PricTour === 'number' ? co.PricTour : 0) * (typeof co.ContOrdeUnits === 'number' ? co.ContOrdeUnits : 0)), 0);
      setOrderData({
        ...orderData, OrdeTotal: total,
        OrdePaymentStatus: orderData.OrdePaymentStatus ?? (total > 0 ? PaymentStatus.PAYED_AND_NOT_CONFIRMED : PaymentStatus.PAYED_AND_CONFIRMED),
        OrdePayMethod: orderData.OrdePayMethod ?? (total > 0 ? PaymentMethods.PAYCOMET_METHOD : PaymentMethods.FREE_METHOD)
      });
      setReload(false);
    }
  }, [contentsOrder, orderData, setOrderData, reload]);

  useEffect(() => {
    if (orderData.OrdeTotal && !orderData.OrdeSubtotal) {
      setOrderData({ ...orderData, OrdeSubtotal: orderData.OrdeTotal });
    }
  }, [contentsOrder, orderData, setOrderData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setOrderData({ ...orderData, [e.target.name]: e.target.value });

  const handleChangeAntd = (n: string, v: string | number | boolean) =>
    setOrderData({ ...orderData, [n]: v });

  const handleChangeSendReminders = (sendReminders: boolean) => {
    setOrderData({ ...orderData, sendReminders: sendReminders });
    const newContentsOrder = [...contentsOrder];
    for (let i = 0; i < newContentsOrder.length; i++)
      newContentsOrder[i].ContOrdeReminderSent = sendReminders;
    setContentsOrder(newContentsOrder);
  };

  return (
    <Card>
      <Row>
        <Col md={24} style={{ marginBottom: 12 }}>
          <OTSelect value={orderData['OrdePayMethod']} style={{ width: '100%' }}
            onChange={v => handleChangeAntd('OrdePayMethod', v)}
          >
            {Object.entries(PaymentMethods).map(([, value], i) => (
              <OTSelect.Option key={i} value={value}>{PaymentMethodsTexts[value]}</OTSelect.Option>
            ))}
          </OTSelect>
        </Col>
        <Col md={24} style={{ marginBottom: 6 }}>
          <OTSelect value={orderData['OrdePaymentStatus']} style={{ width: '100%' }}
            onChange={v => handleChangeAntd('OrdePaymentStatus', v)}
          >
            {Object.entries(PaymentStatus).map(([, value], i) => (
              <OTSelect.Option key={i} value={value}>{PaymentStatusTexts[value]}</OTSelect.Option>
            ))}
          </OTSelect>
          <span>Confirmela para que no se elimine en 30 minutos</span>
        </Col>
        <Col md={24} style={{ marginBottom: 6 }}>
          <span>Total:</span>
          <Input
            placeholder="Total"
            name="OrdeTotal"
            value={orderData.OrdeTotal}
            onChange={e => {
              const total = parseFloat(e.target.value);
              if (isNaN(total))
                setOrderData({ ...orderData, OrdeTotal: undefined });
              else
                setOrderData({
                  ...orderData,
                  OrdeTotal: total,
                  OrdeSubtotal: total * ((100 - (orderData.OrdeDiscount ?? 0)) / 100),
                });
            }}
            suffix={<EuroOutlined />}
            type="number"
          />
        </Col>
        <Col md={24} style={{ marginBottom: 6 }}>
          <span>Subtotal:</span>
          <Input
            placeholder="Subtotal"
            name="OrdeSubtotal"
            value={orderData.OrdeSubtotal}
            onChange={e => {
              const subtotal = parseFloat(e.target.value);
              if (isNaN(subtotal))
                setOrderData({ ...orderData, OrdeSubtotal: undefined });
              else
                setOrderData({
                  ...orderData, OrdeDiscount: (100 - ((subtotal / (orderData.OrdeTotal ?? 1)) * 100)),
                  OrdeSubtotal: subtotal
                });
            }}
            suffix={<EuroOutlined />}
            type="number"
          />
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <span>Decuento:</span>
          <Input placeholder="Descuento"
            name="OrdeDiscount"
            value={orderData.OrdeDiscount}
            onChange={e => {
              const discount = parseFloat(e.target.value);
              if (isNaN(discount))
                setOrderData({ ...orderData, OrdeDiscount: undefined });
              else
                setOrderData({
                  ...orderData, OrdeDiscount: discount,
                  OrdeSubtotal: (orderData.OrdeTotal ?? 0) * ((100 - discount) / 100),
                });
            }}
            suffix={<PercentageOutlined />}
            type="number"
          />
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Switch
            checked={orderData.OrdeReviewEmailSent}
            onChange={v => setOrderData({ ...orderData, OrdeReviewEmailSent: v })}
          /><span style={{ paddingLeft: 6, fontSize: 15 }}>Ya enviado Email Review</span>
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Switch
            checked={orderData.sendReminders}
            onChange={handleChangeSendReminders}
          /><span style={{ paddingLeft: 6, fontSize: 15 }}>Ya enviado Recordatorios</span>
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Switch
            checked={typeof orderData.invoiced === 'boolean' ? orderData.invoiced : false}
            onChange={v => setOrderData({ ...orderData, invoiced: v })}
          /><span style={{ paddingLeft: 6, fontSize: 15 }}>Ya Facturada</span>
          {orderData.invoiced &&
            <Input placeholder="Número Factura"
              name="invoiceNumber"
              value={typeof orderData.invoiceNumber === 'string' ? orderData.invoiceNumber : ''}
              style={{ marginTop: 12 }}
              onChange={handleChange}
            />
          }
        </Col>
      </Row>
    </Card>
  );
};

export default ODPaymentInfo;