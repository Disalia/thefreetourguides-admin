import { SaveOutlined } from "@ant-design/icons";
import {
  Breadcrumb,
  Button,
  Card,
  Col,
  DatePicker,
  Input,
  App,
  Row,
  Switch,
} from "antd";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTInput from "../../components/OTInput";
import { apiInstance } from "../../providers/apis.providers";
import { getOrderById } from "../../providers/orders.providers";
import { dayjsFormatFullDate } from "../../constants/dates";
import {
  PaymentMethods,
  PaymentMethodsTexts,
  PaymentStatus,
  PaymentStatusTexts,
} from "../../constants/payments";
import { dateDeleteTimezone, dateWithUTC0 } from "../../utils/dates.utils";
import dayjs, { Dayjs } from "dayjs";
import OTSelect from "../../components/common/OTSelect";

interface OrderData {
  OrdeName?: string;
  OrdeLastName?: string;
  OrdePhone?: string;
  OrdeEmail?: string;
  OrdeTotal?: string;
  OrdeSubtotal?: string;
  OrdePayMethod?: number;
  OrdePaymentStatus?: number;
  OrdeTimestamp?: Dayjs;
  OrdeReviewEmailSent?: boolean;
  OrdeDiscount?: number;
  recalulateTotal?: boolean;
  OrdeComment?: string;
}

const OrderForm = ({ editing = false }: { editing?: boolean }) => {
  const {message} = App.useApp();
  const { ordeId } = useParams<{ ordeId?: string }>();
  const [datos, setDatos] = useState<OrderData>({
    OrdeName: "",
    OrdeLastName: "",
    OrdePhone: "",
    OrdeEmail: "",
    OrdeTotal: "",
    OrdeSubtotal: "",
    OrdePayMethod: 0,
    OrdePaymentStatus: 1,
    OrdeTimestamp: dayjs(),
  });
  const [loading, setLoading] = useState<boolean>(false);

  const navigate = useNavigate();

  useEffect(() => {
    const cargarData = async () => {
      if (editing && ordeId) {
        try {
          const order = await getOrderById(ordeId);
          const date = dateDeleteTimezone(dateWithUTC0(order.OrdeTimestamp));
          setDatos({ ...order, OrdeTimestamp: dayjs(date) });
        } catch (error) {
          console.error("Error loading order:", error);
        }
      }
    };
    cargarData();
  }, [ordeId, editing]);

  useEffect(() => {
    setDatos({
      ...datos,
      OrdeTotal: datos.OrdeTotal ?? "".toString().replace(",", "."),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos.OrdeTotal]);

  useEffect(() => {
    setDatos({
      ...datos,
      OrdeSubtotal: datos.OrdeSubtotal ?? "".toString().replace(",", "."),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos.OrdeSubtotal]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const handleChangeAntd = (
    n: string,
    v: string | number | boolean | Date | Dayjs | undefined
  ) => setDatos({ ...datos, [n]: v });

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (datos.OrdeName && datos.OrdeName.length > 0) {
      setLoading(true);

      try {
        // Format the date using the existing utility function
        const data = {
          ...datos,
          OrdeTimestamp: datos.OrdeTimestamp
            ? datos.OrdeTimestamp.toDate()
            : new Date(),
        };

        let response;
        if (editing && ordeId) {
          response = await apiInstance.put("/orders/" + ordeId, data);
        } else {
          response = await apiInstance.post("/orders", data);
        }

        const responseData = response.data;

        if (responseData.success) {
          message.success(
            "Se ha " +
              (editing ? "editado" : "agregado") +
              " la orden / reserva."
          );
          navigate("/orders");
        }
      } catch (error) {
        console.error("Error saving order:", error);
        message.error("Failed to save order");
      } finally {
        setLoading(false);
      }
    } else {
      message.warning("Complete todos los campos.");
    }
  };

  return (
    <>
      <Breadcrumb
        style={{ marginTop: 0, marginBottom: 10 }}
        items={[
          { title: "Reserva" },
          ...(editing ? [{ title: datos.OrdeName }] : []),
          { title: editing ? "Editar" : "Agregar" },
        ]}
      />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? "Editar" : "Agregar") + " Reserva"}>
            <form onSubmit={sendForm}>
              <Row>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingRight: 5 }}
                >
                  <OTInput
                    name={"OrdeName"}
                    onChange={handleChange}
                    value={datos["OrdeName"]}
                    placeholder={"Nombre"}
                  />
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingLeft: 5 }}
                >
                  <OTInput
                    name={"OrdeLastName"}
                    onChange={handleChange}
                    value={datos["OrdeLastName"]}
                    placeholder={"Apellido/s"}
                  />
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingRight: 5 }}
                >
                  <OTInput
                    name={"OrdeEmail"}
                    onChange={handleChange}
                    value={datos["OrdeEmail"]}
                    placeholder={"Correo Electrónico"}
                  />
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingLeft: 5 }}
                >
                  <OTInput
                    name={"OrdePhone"}
                    onChange={handleChange}
                    value={datos["OrdePhone"]}
                    placeholder={"Número de Teléfono"}
                  />
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingRight: 5 }}
                >
                  <OTInput
                    name={"OrdeTotal"}
                    onChange={handleChange}
                    value={datos["OrdeTotal"]}
                    placeholder={"Total"}
                  />
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingLeft: 5 }}
                >
                  <OTInput
                    name={"OrdeSubtotal"}
                    onChange={handleChange}
                    value={datos["OrdeSubtotal"]}
                    placeholder={"Subtotal"}
                  />
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingRight: 5 }}
                >
                  <OTSelect
                    value={datos["OrdePayMethod"]}
                    style={{ width: "100%" }}
                    onChange={(v) => handleChangeAntd("OrdePayMethod", v)}
                  >
                    {Object.entries(PaymentMethods).map(([, value], i) => (
                      <OTSelect.Option key={i} value={value}>
                        {PaymentMethodsTexts[value]}
                      </OTSelect.Option>
                    ))}
                  </OTSelect>
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 0, paddingLeft: 5 }}
                >
                  <OTSelect
                    value={datos["OrdePaymentStatus"]}
                    style={{ width: "100%" }}
                    onChange={(v) => handleChangeAntd("OrdePaymentStatus", v)}
                  >
                    {Object.entries(PaymentStatus).map(([, value], i) => (
                      <OTSelect.Option key={i} value={value}>
                        {PaymentStatusTexts[value]}
                      </OTSelect.Option>
                    ))}
                  </OTSelect>
                  <span>Confirmela para que no se elimine en 30 minutos</span>
                </Col>
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingBottom: 10, paddingRight: 5 }}
                >
                  <DatePicker
                    format={dayjsFormatFullDate}
                    value={datos["OrdeTimestamp"]}
                    onChange={(v) => handleChangeAntd("OrdeTimestamp", v)}
                    style={{ width: "100%" }}
                    showTime
                  />
                </Col>
                <Col md={12} style={{ paddingLeft: 5 }}>
                  <Switch
                    checked={datos.OrdeReviewEmailSent}
                    id={"OrdeReviewEmailSent"}
                    onChange={(v) => handleChangeAntd("OrdeReviewEmailSent", v)}
                  />
                  <label
                    htmlFor={"OrdeReviewEmailSent"}
                    style={{ fontSize: 16, marginLeft: 10 }}
                  >
                    Email Reseña Enviado
                  </label>
                </Col>
                <Col md={12} style={{ paddingBottom: 5, paddingRight: 5 }}>
                  <Input
                    value={datos.OrdeDiscount}
                    name={"OrdeDiscount"}
                    onChange={handleChange}
                    type="number"
                    suffix={"%"}
                  />
                </Col>
                <Col md={12} style={{ paddingBottom: 5, paddingLeft: 5 }}>
                  <Switch
                    checked={datos.recalulateTotal}
                    id={"recalulateTotal"}
                    onChange={(v) => handleChangeAntd("recalulateTotal", v)}
                  />
                  <label
                    htmlFor={"recalulateTotal"}
                    style={{ fontSize: 16, marginLeft: 10 }}
                  >
                    Recalcular Total
                  </label>
                </Col>
                <Col md={24} style={{ paddingBottom: 10 }}>
                  <label
                    htmlFor={"OrdeComment"}
                    style={{ fontSize: 14, paddingBottom: 5 }}
                  >
                    Comentarios de la Reserva
                  </label>
                  <Input.TextArea
                    name={"OrdeComment"}
                    rows={5}
                    onChange={handleChange}
                    style={{ width: "100%" }}
                    placeholder={"Comentarios de la Reserva"}
                    value={datos.OrdeComment}
                  />
                </Col>
              </Row>
              <Button
                style={{ float: "right" }}
                type="primary"
                loading={loading}
                htmlType="submit"
              >
                <SaveOutlined />
                Guardar Datos
              </Button>
            </form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default OrderForm;
