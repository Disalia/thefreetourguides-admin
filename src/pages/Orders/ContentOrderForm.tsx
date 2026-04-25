import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Switch, Row, Spin } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import { apiInstance, getDateTours } from '../../providers/apis.providers';
import { formatOnlyDate } from '../../constants/dates';
import { getHourTours, type GetHourTours } from '../../providers/hourTours.providers';
import { mySQLToFormat } from '../../utils/dates.utils';
import OTTourSelector from '../../components/Selectors/OTTourSelector';
import { getPriceTours } from '../../providers/priceTours.providers';
import { getContentOrderById } from '../../providers/contentOrders.providers';
import type { ContentOrder, DateTour as ApiDateTour, PriceTour as ApiPriceTour } from '../../types/api.types';
import OTSelect from '../../components/common/OTSelect';

interface FormData {
  recalculateTotal?: boolean;
  ContOrdeTourName?: string;
  ContOrdeUnits?: number;
  ContOrdeShowed?: number;
  ContOrdeInvoiced?: number;
  ContOrdeInvoiceNumber?: string;
  ContOrdeReminderSent?: number;
  DateTourID?: number;
  HourTourID?: number;
  PricTourID?: number;
  [key: string]: string | number | boolean | undefined; // Index signature for dynamic properties
}

const ContentOrderForm = ({ editing = false }: { editing?: boolean }) => {
  const { contOrdeId, ordeId } = useParams<{ contOrdeId?: string; ordeId?: string }>();
  const [datos, setDatos] = useState<FormData>({
    recalculateTotal: false, ContOrdeTourName: ''
  });
  const [loading, setLoading] = useState<boolean>(true);

  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [tourId, setTourId] = useState<number | undefined>(undefined);

  const [dates, setDates] = useState<ApiDateTour[]>([]);
  const [dateId, setDateId] = useState<number>(-1);

  const [hours, setHours] = useState<GetHourTours[]>([]);
  const [hourId, setHourId] = useState<number>(-1);

  const [prices, setPrices] = useState<ApiPriceTour[]>([]);
  const [pricId, setPricId] = useState<number>(-1);

  useEffect(() => {
    const cargarData = async () => {
      setLoading(true);
      if (editing && contOrdeId) {
        try {
          const order: ContentOrder = await getContentOrderById(contOrdeId);
          // Extract only the form-related properties we need
          const formData: FormData = {
            recalculateTotal: false,
            ContOrdeTourName: order.ContOrdeTourName,
            ContOrdeUnits: order.ContOrdeUnits,
            ContOrdeShowed: order.ContOrdeShowed,
            ContOrdeInvoiced: order.ContOrdeInvoiced,
            ContOrdeInvoiceNumber: order.ContOrdeInvoiceNumber || '',
            ContOrdeReminderSent: order.ContOrdeReminderSent,
            DateTourID: order.DateTourID,
            HourTourID: order.HourTourID,
            PricTourID: order.PricTourID,
          };
          setDatos(formData);
          setPricId(order.PricTourID ?? -1);
          setHourId(order.HourTourID ?? -1);
          setDateId(order.DateTourID ?? -1);
          setTourId(order.TourID);
        } catch (error) {
          console.error("Error loading content order:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [ordeId, editing, contOrdeId]);

  useEffect(() => {
    const cargarData = async () => {
      if (tourId !== undefined && !loading) {
        try {
          const d: ApiDateTour[] = await getDateTours(tourId);
          const thereIsNoDefault = editing ? d.findIndex(date => date.DateTourID == datos.DateTourID) == -1 : true;
          if (thereIsNoDefault && d.length > 0) setDateId(d[0].DateTourID);
          else if (datos.DateTourID) setDateId(datos.DateTourID);
          setDates(d);
        } catch (error) {
          console.error("Error loading dates:", error);
        }
      }
    };
    cargarData();
  }, [tourId, loading, editing, datos.DateTourID]);

  useEffect(() => {
    const cargarData = async () => {
      if (dateId != -1 && !loading) {
        try {
          const h: GetHourTours[] = await getHourTours(dateId.toString());
          const thereIsNoDefault = editing ? h.findIndex(hour => hour.HourTourID == datos.HourTourID) == -1 : true;
          if (thereIsNoDefault && h.length > 0) setHourId(h[0].HourTourID);
          else if (datos.HourTourID) setHourId(datos.HourTourID);
          setHours(h);
        } catch (error) {
          console.error("Error loading hours:", error);
        }
      }
    };
    cargarData();
  }, [dateId, loading, editing, datos.HourTourID]);

  useEffect(() => {
    const cargarData = async () => {
      if (hourId != -1 && !loading) {
        try {
          const p: ApiPriceTour[] = await getPriceTours(hourId.toString());
          const thereIsNoDefault = editing ? p.findIndex(pric => pric.PricTourID == datos.PricTourID) == -1 : true;
          if (thereIsNoDefault && p.length > 0) setPricId(p[0].PricTourID);
          else if (datos.PricTourID) setPricId(datos.PricTourID);
          setPrices(p);
        } catch (error) {
          console.error("Error loading prices:", error);
        }
      }
    };
    cargarData();
  }, [hourId, loading, editing, datos.PricTourID]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDatos(prev => ({ ...prev, [name]: value }));
  };

  const handleChangeAntd = (n: string, v: string | number | boolean) => {
    setDatos(prev => ({ ...prev, [n]: v }));
  };

  useEffect(() => {
    if (!datos.ContOrdeInvoiced)
      setDatos(d => ({ ...d, ContOrdeInvoiceNumber: '' }));
  }, [datos.ContOrdeInvoiced]);

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    // if (datos.OrdeName.length) {

    setLoading(true);

    try {
      // Prepare data for submission
      const submissionData = {
        ...datos,
        ContOrdeUnits: Number(datos.ContOrdeUnits),
        ContOrdeShowed: Number(datos.ContOrdeShowed),
        ContOrdeReminderSent: Boolean(datos.ContOrdeReminderSent),
        pricTourId: pricId,
        ordeId: ordeId ? parseInt(ordeId, 10) : undefined,
        tourId: tourId,
      };

      let response;
      if (editing && contOrdeId) {
        response = await apiInstance.put('/contentOrders/' + contOrdeId, submissionData);
      } else {
        response = await apiInstance.post('/contentOrders', submissionData);
      }

      const responseData = response.data;

      if (responseData.success) {
        messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el contenido de la reserva.');
        if (ordeId) {
          navigate(`/orders/${ordeId}/content`);
        }
      }
    } catch (error) {
      console.error("Error saving content order:", error);
      messageApi.error("Failed to save content order");
    } finally {
      setLoading(false);
    }
    // } else {
    //     message.warn('Complete todos los campos.');
    // }
  };

  return (
    <>
      <Breadcrumb
        style={{ marginTop: 0, marginBottom: 10 }}
        items={[
          { title: "Contenido Reservas" },
          ...(editing && datos.ContOrdeName 
            ? [{ title: datos.ContOrdeName }] 
            : []),
          { title: editing ? 'Editar' : 'Agregar' }
        ]}
      />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Contenido Reserva'}>
            <form onSubmit={sendForm}>
              <Row>
                <Col md={24} lg={12} style={{ paddingRight: 5 }}>
                  {!loading ?
                    <OTTourSelector style={{ width: '100%' }} onChange={v => setTourId(v)} value={tourId} />
                    : <Spin size={"small"} />
                  }
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5 }}>
                  <OTSelect 
                    value={dateId != -1 ? dateId : 'Seleccione Tour'} 
                    onChange={v => setDateId(typeof v === 'string' ? parseInt(v, 10) : v)} 
                    style={{ width: '100%' }}
                  >
                    {dates.map(d =>
                      <OTSelect.Option key={d.DateTourID} value={d.DateTourID}>{mySQLToFormat(d.DateTour, formatOnlyDate)}</OTSelect.Option>
                    )}
                  </OTSelect>
                </Col>
                <Col md={24} lg={12} style={{ paddingTop: 12, paddingRight: 5 }}>
                  <OTSelect 
                    value={hourId != -1 ? hourId : 'Seleccione Fecha'} 
                    onChange={v => setHourId(typeof v === 'string' ? parseInt(v, 10) : v)} 
                    style={{ width: '100%' }}
                  >
                    {hours.map(d =>
                      <OTSelect.Option key={d.HourTourID} value={d.HourTourID}>
                        {d.HourTour.substring(11, 16)} | {d.ProvName} | {d.LocaName}
                      </OTSelect.Option>
                    )}
                  </OTSelect>
                </Col>
                <Col md={24} lg={12} style={{ paddingTop: 12, paddingLeft: 5 }}>
                  <OTSelect 
                    value={pricId != -1 ? pricId : 'Seleccione Fecha'} 
                    onChange={v => setPricId(typeof v === 'string' ? parseInt(v, 10) : v)} 
                    style={{ width: '100%' }}
                  >
                    {prices.map(d =>
                      <OTSelect.Option key={d.PricTourID} value={d.PricTourID}>
                       {d.PricTourName} | {d.PricTour}€
                      </OTSelect.Option>
                    )}
                  </OTSelect>
                </Col>
                <Col md={24} lg={12} style={{ paddingTop: 12, paddingRight: 5 }}>
                  <OTInput name={'ContOrdeUnits'}
                    onChange={handleChange}
                    value={datos['ContOrdeUnits']?.toString() || ''}
                    placeholder={'Viajeros'}
                  />
                </Col>
                <Col md={24} lg={12} style={{ paddingTop: 12, paddingLeft: 5 }}>
                  <OTInput name={'ContOrdeShowed'}
                    onChange={handleChange}
                    value={datos['ContOrdeShowed']?.toString() || ''}
                    placeholder={'Presentados (iniciar con total viajeros)'}
                  />
                </Col>
                {/* <Col md={24} lg={24} style={{ paddingTop: 3, paddingRight: 5 }}>
                  <OTContentOrderCanceledSelector value={datos['ContOrdeIsCanceled']}
                    onChange={v => handleChangeAntd('ContOrdeIsCanceled', v)} style={{ width: '100%' }}
                  />
                </Col> */}
                <Col md={24} lg={12} style={{ paddingLeft: 5, paddingTop: 12 }}>
                  <Switch 
                    checked={!!datos.ContOrdeInvoiced} 
                    id={"ContOrdeInvoiced"}
                    onChange={v => handleChangeAntd('ContOrdeInvoiced', v ? 1 : 0)}
                  />
                  <label htmlFor={"ContOrdeInvoiced"} style={{ fontSize: 16, marginLeft: 10 }}>Ya Facturada</label>
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5, paddingTop: 12 }}>
                  {datos.ContOrdeInvoiced
                    ? <OTInput name={'ContOrdeInvoiceNumber'}
                      onChange={handleChange}
                      value={datos['ContOrdeInvoiceNumber'] || ''}
                      placeholder={'Num Factura (opcional)'}
                    />
                    : null}
                </Col>
                <Col md={12} style={{ paddingTop: 8, paddingLeft: 5 }}>
                  <Switch 
                    checked={!!datos.recalculateTotal} 
                    id={"recalcularTotal"}
                    onChange={v => handleChangeAntd('recalculateTotal', v)}
                  />
                  <label htmlFor={"recalcularTotal"} style={{ fontSize: 16, marginLeft: 10 }}>Recalcular Total Precio Reserva</label>
                </Col>
                <Col md={12} style={{ paddingTop: 8 }}>
                  <Switch 
                    checked={!!datos.ContOrdeReminderSent} 
                    id={"ContOrdeReminderSent"}
                    onChange={v => handleChangeAntd('ContOrdeReminderSent', v ? 1 : 0)}
                  />
                  <label htmlFor={"ContOrdeReminderSent"} style={{ fontSize: 16, marginLeft: 10 }}>Recordatorio Enviado</label>
                </Col>
              </Row>
              <Button style={{ float: 'right' }} type='primary' loading={loading} htmlType='submit'>
                <SaveOutlined />Guardar Datos
              </Button>
            </form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ContentOrderForm;