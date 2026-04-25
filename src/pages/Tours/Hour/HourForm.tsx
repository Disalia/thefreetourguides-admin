import { CalendarOutlined, SaveOutlined } from "@ant-design/icons";
import {
  App,
  Breadcrumb,
  Button,
  Card,
  Col,
  Input,
  Row,
  Switch,
  TimePicker,
} from "antd";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  apiInstance,
  getLocales,
  getProviders,
} from "../../../providers/apis.providers";
import Title from "antd/lib/typography/Title";
import OTInput from "../../../components/OTInput";
import OTLocaleSelector from "../../../components/Selectors/OTLocaleSelector";
import OTProviderSelector from "../../../components/Selectors/OTProviderSelector";
import {
  getHourTourById,
  type HourTourById,
} from "../../../providers/hourTours.providers";
import { useUser } from "../../../hooks/userHooks";
import { Role } from "../../../constants/roles";
import dayjs, { Dayjs } from "dayjs";
import type { Provider } from "../../../types/api.types";

interface Datos extends HourTourById {
  horas: string;
}

interface Locale {
  LocaID: number;
  LocaName: string;
}

const HourForm = ({ editing = false }: { editing?: boolean }) => {
  const { tourId, dateTourId, hourTourId } = useParams<{
    tourId?: string;
    dateTourId?: string;
    hourTourId?: string;
  }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<Datos>({ horas: "" } as Datos);
  const [loading, setLoading] = useState<boolean>(true);
  const [multiple, setMultiple] = useState<boolean>(!editing);
  const [localeProvider, setLocaleProvider] = useState<string>("Cargando...");
  const [locales, setLocales] = useState<Locale[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);

  const { user } = useUser();
  const roleId = user?.roleId || 0;

  useEffect(() => {
    const cargarData = async () => {
      try {
        const l = await getLocales();
        const p = await getProviders();

        setLocales(l);
        setProviders(p);
        if (editing && hourTourId) {
          const hourTour = await getHourTourById(hourTourId);
          setDatos({ ...hourTour, HourTour: typeof hourTour.HourTour === 'string' ? dayjs(hourTour.HourTour).utc().format('YYYY-MM-DDTHH:mm:ss') : hourTour.HourTour.utc().format('YYYY-MM-DDTHH:mm:ss') } as Datos);

          setLocaleProvider(
            l?.find(
              (loc) =>
                (loc.LocaID = p?.find(
                  (pro) => (pro.ProvID = hourTour.ProvID)
                )?.LocaID || 0)
            )?.LocaName || ''
          );
        }
      } catch (error) {
        console.error("Error loading hour form data:", error);
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, tourId, hourTourId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (
    n: string,
    v: string | number | boolean | Dayjs | undefined
  ) => setDatos({ ...datos, [n]: v });

  const handleChangeProvider = (id: number) => {
    handleChangeAntd("ProvID", id);
    if (id !== undefined && providers.length && locales.length) {
      const prov = providers.find((p) => p.ProvID === id);
      if (prov) {
        const nombre = locales.find((l) => l.LocaID === prov.LocaID);
        if (nombre) {
          setLocaleProvider(nombre.LocaName);
        }
      }
    }
  };

  const sendForm = async () => {
    if (
      (datos.HourTour && datos.HourTour.toString().length > 0) ||
      (datos.horas && datos.horas.toString().length > 0)
    ) {
      setLoading(true);

      try {
        const data = {
          ...datos,
          DateTourID: dateTourId ? Number(dateTourId) : undefined,
          HourTourAvailable: Number(datos.HourTourAvailable),
          HourTourRollCalled: !!datos.HourTourRollCalled,
          multiple,
        };

        // Create a copy for the API call
        const apiData: Record<string, unknown> = { ...data  };

        if (editing || !multiple) {
          apiData.HourTour = typeof datos.HourTour === 'string' ? datos.HourTour + '.000Z' : `${(datos.HourTour as Dayjs).format('YYYY-MM-DDTHH:mm:ss[.000Z]')}`;
        }

        let response;
        if (editing && hourTourId) {
          response = await apiInstance.put(
            "/tours/hours/" + hourTourId,
            apiData
          );
        } else {
          response = await apiInstance.post("/tours/hours", apiData);
        }
        const responseData = response.data;

        if (!multiple && responseData.success) {
          messageApi.success(
            "Se ha " + (editing ? "editado" : "agregado") + " la hora."
          );
          if (tourId && dateTourId) {
            navigate(`/tours/${tourId}/dates/${dateTourId}/hours`);
          }
        } else if (multiple && !responseData.success) {
          messageApi.warning(responseData.message);
        } else if (multiple && responseData.success) {
          messageApi.success(responseData.message);
          if (tourId && dateTourId) {
            navigate(`/tours/${tourId}/dates/${dateTourId}/hours`);
          }
        }
      } catch (error) {
        console.error("Error saving hour:", error);
        messageApi.error("Failed to save hour");
      } finally {
        setLoading(false);
      }
    } else {
      messageApi.warning("Complete todos los campos.");
    }
  };

  return (
    <>
      <Breadcrumb
        style={{ marginTop: 0, marginBottom: 10 }}
        items={[{ title: "Horas" }, { title: editing ? "Editar" : "Agregar" }]}
      />

      <Row>
        <Col
          lg={24}
          xl={roleId == Role.ADMIN ? 20 : 14}
          xxl={roleId == Role.ADMIN ? 16 : 12}
        >
          <Card
            title={
              <Row>
                <Col md={12}>
                  <Title style={{ fontSize: 18 }}>
                    {editing ? "Editar" : "Agregar"} Hora
                  </Title>
                </Col>
                <Col md={12}>
                  {!editing ? (
                    <Switch
                      style={{ float: "right" }}
                      checkedChildren={
                        <>
                          <CalendarOutlined /> Inserción Múltiple
                        </>
                      }
                      unCheckedChildren={
                        <>
                          <CalendarOutlined /> Inserción Única
                        </>
                      }
                      checked={multiple}
                      onClick={(v) => setMultiple(v)}
                    />
                  ) : null}
                </Col>
              </Row>
            }
          >
            <Row style={{ paddingBottom: 12 }}>
              {roleId == Role.ADMIN ? (
                <Col
                  md={24}
                  lg={12}
                  style={{ paddingTop: 12, paddingRight: 10 }}
                >
                  {loading ? null : (
                    <OTProviderSelector
                      value={datos["ProvID"]}
                      onChange={(v) => handleChangeProvider(v)}
                      style={{ width: "100%" }}
                    />
                  )}
                  <div>Idioma principal provedor: {localeProvider}</div>
                </Col>
              ) : null}
              <Col
                md={24}
                lg={roleId == Role.ADMIN ? 12 : 24}
                style={{ paddingTop: 12 }}
              >
                <OTLocaleSelector
                  value={datos["LocaID"]}
                  onChange={(v) => handleChangeAntd("LocaID", v)}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col
                md={24}
                lg={roleId == Role.ADMIN ? 8 : 12}
                style={{ paddingTop: 12, paddingRight: 10 }}
              >
                {multiple ? (
                  <OTInput
                    placeholder="Horas: 12:00, 14:00, 19:00"
                    value={datos["horas"]}
                    name={"horas"}
                    onChange={(e) => handleChangeAntd("horas", e.target.value)}
                  />
                ) : (
                  <TimePicker
                    placeholder="Hora Única"
                    value={dayjs(datos["HourTour"])}
                    onChange={(v) => handleChangeAntd("HourTour", v)}
                    style={{ width: "100%" }}
                    format={'HH:mm'}
                  />
                )}
              </Col>
              <Col
                md={24}
                lg={roleId == Role.ADMIN ? 8 : 12}
                style={{
                  paddingTop: 12,
                  paddingRight: roleId == Role.ADMIN ? 10 : 0,
                }}
              >
                <Input
                  placeholder="Plazas Disponibles"
                  value={datos.HourTourAvailable}
                  name={"HourTourAvailable"}
                  onChange={handleChange}
                />
              </Col>
              {roleId == Role.ADMIN ? (
                <Col md={24} lg={8} style={{ paddingTop: 12 }}>
                  <Switch
                    checked={!!datos.HourTourRollCalled}
                    onChange={(v) => handleChangeAntd("HourTourRollCalled", v)}
                  />
                  <span style={{ fontSize: 16, marginLeft: 10 }}>
                    Lista Pasada
                  </span>
                </Col>
              ) : null}
            </Row>
            <Button
              style={{ float: "right" }}
              type="primary"
              onClick={sendForm}
              loading={loading}
            >
              <SaveOutlined />
              Guardar Datos
            </Button>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default HourForm;
