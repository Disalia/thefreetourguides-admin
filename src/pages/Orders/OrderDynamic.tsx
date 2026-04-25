import { ArrowLeftOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Card, Col, DatePicker, Input, message, Modal, Row, Steps } from "antd";
import { useEffect, useState } from 'react';
import { dayjsFormatOnlyDate } from "../../constants/dates";
import { loadContentOrder, loadInfoAssistants, loadOrderData, saveContentOrder, saveInfoAssistants, saveOrderData, theresContentOrder, theresInfoAssistants, theresOrderData } from "../../helpers/storage.helpers";
import OrderContent from "./OrderDynamic/ODContentOrder";
import ODInfoAssistants from "./OrderDynamic/ODInfoAssistants";
import ODPaymentInfo from "./OrderDynamic/ODPaymentInfo";
import ODSummary from "./OrderDynamic/ODSummary";
import { createDynamicOrder } from "../../providers/orders.providers";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { OrderData, ContentOrder, InfoAssistants } from "./OrderDynamic/types";
import dayjs from "dayjs";

const { Step } = Steps;

const StepNames = {
  INFO_BUYER: 0,
  CONTENT_ORDER: 1,
  INFO_ASSISTANT: 2,
  INFO_PAYMENT: 3,
  CONFIRM: 4,
}

const OrderDynamic = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [orderData, setOrderData] = useState<OrderData>({
    OrdeReviewEmailSent: true, sendReminders: true, OrdeTimestamp: new Date()
  });
  const [contentsOrder, setContentsOrder] = useState<ContentOrder[]>([]);
  const [infoAssistants, setInfoAssistants] = useState<InfoAssistants>({});
  const [showConfirm, setShowConfirm] = useState<boolean>(false);
  const [loadingCreation, setLoadingCreation] = useState<boolean>(false);

  // Get step from URL search params, default to INFO_BUYER if not present or invalid
  const stepParam = searchParams.get("step");
  const step = isNaN(Number(stepParam)) ? StepNames.INFO_BUYER : Number(stepParam);

  useEffect(() => {
    // If step is not valid, set it to INFO_BUYER
    if (isNaN(Number(stepParam))) {
      setSearchParams({ step: StepNames.INFO_BUYER.toString() });
    }
  }, [stepParam, setSearchParams]);

  useEffect(() => {
    if (theresOrderData()) {
      const data: OrderData = {
        ...orderData,
        ...loadOrderData(),
      };
      if (data.OrdeTimestamp) {
        // Convert to Date object if it's not already
        if (!(data.OrdeTimestamp instanceof Date)) {
          data.OrdeTimestamp = new Date(data.OrdeTimestamp);
        }
      }
      setOrderData(data);
    }
    if (theresContentOrder()) {
      const loadedData = loadContentOrder();
      if (loadedData && Array.isArray(loadedData)) {
        setContentsOrder(loadedData);
      } else if (loadedData && typeof loadedData === 'object' && 'contentsOrder' in loadedData) {
        setContentsOrder(loadedData.contentsOrder as ContentOrder[]);
      }
    }
    if (theresInfoAssistants())
      setInfoAssistants(loadInfoAssistants() as InfoAssistants);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    saveOrderData(orderData);
  }, [orderData]);

  useEffect(() => {
    saveContentOrder({ contentsOrder });
  }, [contentsOrder]);

  useEffect(() => {
    saveInfoAssistants(infoAssistants);
  }, [infoAssistants]);

  const setStep = (newStep: number) => {
    setSearchParams({ step: newStep.toString() });
  };

  const handleBefore = () => {
    const anyToursRequiresInfo = contentsOrder.some(c => c.TourAskAssistantInfo);

    let finalStep = 0;

    if (step == StepNames.INFO_PAYMENT && !anyToursRequiresInfo) finalStep = StepNames.CONTENT_ORDER;
    else finalStep = step - 1;

    setStep(Math.max(finalStep, 0));
  };

  const handleNext = () => {
    const anyToursRequiresInfo = contentsOrder.some(c => c.TourAskAssistantInfo);

    let finalStep = 0;

    if (step == StepNames.CONTENT_ORDER && !anyToursRequiresInfo)
      finalStep = StepNames.INFO_PAYMENT;
    else if (step == StepNames.CONFIRM)
      return setShowConfirm(true);
    else finalStep = step + 1;

    setStep(Math.min(finalStep, Object.keys(StepNames).length - 1));
  };

  const handleSubmit = async () => {
    setLoadingCreation(true);

    try {
      // Create the payload structure expected by the API
      const payload = {
        orderData: {
          ...orderData,
          OrdeTimestamp: orderData.OrdeTimestamp ? 
            new Date(orderData.OrdeTimestamp).toISOString().slice(0, 19).replace('T', ' ') : 
            new Date().toISOString().slice(0, 19).replace('T', ' ')
        },
        contentOrder: contentsOrder,
        assistants: infoAssistants,
      };
      
      // Remove undefined properties from orderData
      Object.keys(payload.orderData).forEach(key => {
        if (payload.orderData[key as keyof typeof payload.orderData] === undefined) {
          delete payload.orderData[key as keyof typeof payload.orderData];
        }
      });
      
      await createDynamicOrder(payload);

      setLoadingCreation(false);
      setShowConfirm(false);

      message.success("Orden Creada Correctamente");

      // removeOrderData();
      // removeContentOrder();
      // removeInfoAssistants();

      navigate("/orders");
    } catch (e) {
      setLoadingCreation(false);
      console.error("Error creating order:", e);
      message.error("Error creando orden.");
    }
  };

  return (
    <>
      <Modal
        title="Confirmar Reserva"
        open={showConfirm} // Use 'open' instead of 'visible' for newer versions of Ant Design
        onOk={handleSubmit}
        onCancel={() => setShowConfirm(false)}
        okText="Aceptar"
        cancelText="Cancelar"
        confirmLoading={loadingCreation}
      >
        Por favor, pulse aceptar para generar la reserva.
      </Modal>
      <Breadcrumb style={{ marginBottom: 12 }} items={[
        { title: 'Reservas' },
        { title: 'Agregar Dinamicamente' }
      ]} />
      <Card styles={{ body: { padding: '20px 10px' } }}>
        <Steps size="small" current={step}>
          <Step title="Información Del Comprador" />
          <Step title="Contenido Reservas" />
          <Step title="Información Asistentes" />
          <Step title="Información de Pago" />
          <Step title="Confirmar" />
        </Steps>
      </Card>
      <Card styles={{ body: { padding: '5px 10px' } }} style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button type="primary" icon={<ArrowLeftOutlined />} onClick={handleBefore}>Anterior</Button>
          <Button type="primary" onClick={handleNext}>Siguiente <ArrowRightOutlined /></Button>
        </div>
      </Card>
      <Row style={{ marginBottom: 12 }}>
        {[
          <Col md={24} xl={12} xxl={8}>
            <OrderInfoBuyer orderData={orderData} setOrderData={setOrderData} />
          </Col>,
          <Col md={24} xxl={18}>
            <OrderContent contentsOrder={contentsOrder}
              setContentsOrder={setContentsOrder}
            />
          </Col>,
          <Col md={24} xxl={18}>
            <ODInfoAssistants
              contentsOrder={contentsOrder}
              infoTravellers={infoAssistants}
              setInfoTravellers={setInfoAssistants}
            />
          </Col>,
          <Col md={24} xl={12} xxl={8}>
            <ODPaymentInfo
              contentsOrder={contentsOrder}
              orderData={orderData}
              setOrderData={setOrderData}
              setContentsOrder={setContentsOrder}
            />
          </Col>,
          <Col md={24}>
            <ODSummary
              contentsOrder={contentsOrder}
              orderData={{
                ...orderData,
                OrdeTimestamp: orderData.OrdeTimestamp ? 
                  (typeof orderData.OrdeTimestamp === 'string' ? 
                    orderData.OrdeTimestamp : 
                    new Date(orderData.OrdeTimestamp.valueOf())) : 
                  undefined
              }}
              infoAssistants={infoAssistants}
            />
          </Col>
        ][step as number]}
      </Row>
    </>
  );
};

interface OrderInfoBuyerProps {
  orderData: OrderData;
  setOrderData: React.Dispatch<React.SetStateAction<OrderData>>;
}

const OrderInfoBuyer = ({ orderData, setOrderData }: OrderInfoBuyerProps) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setOrderData({ ...orderData, [e.target.name]: e.target.value });

  return (
    <Card title="Información Del Comprador">
      <Row>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Input placeholder="Nombre"
            name="OrdeName"
            value={orderData.OrdeName}
            onChange={handleChange}
          />
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Input placeholder="Apellido/s"
            name="OrdeLastName"
            value={orderData.OrdeLastName}
            onChange={handleChange}
          />
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Input placeholder="Correo Electrónico"
            name="OrdeEmail"
            value={orderData.OrdeEmail}
            onChange={handleChange}
          />
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Input placeholder="Teléfono"
            name="OrdePhone"
            value={orderData.OrdePhone}
            onChange={handleChange}
          />
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Input.TextArea placeholder="Comentario"
            name="OrdeComment"
            value={orderData.OrdeComment}
            onChange={handleChange}
          />
        </Col>
        <Col md={24} style={{ marginBottom: 12 }}>
          <DatePicker
            placeholder="Fecha de Compra"
            name="OrdeTimestamp"
            format={dayjsFormatOnlyDate}
            value={orderData.OrdeTimestamp ? dayjs(orderData.OrdeTimestamp) : null}
            onChange={(date) => setOrderData({ ...orderData, OrdeTimestamp: date ? date.toDate() : undefined })}
            style={{ width: '100%' }}
          />
        </Col>
      </Row>
    </Card>
  );
};

export default OrderDynamic;