import { CalendarOutlined, DeleteOutlined, PlusCircleOutlined, SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, DatePicker, Input, Row, Switch } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { apiInstance, getDateTourById, getLocales, getProviders, getTourById } from '../../../providers/apis.providers';
import { dayjsFormatOnlyDate } from '../../../constants/dates';
import Title from 'antd/lib/typography/Title';
import OTInput from '../../../components/OTInput';
import OTLocaleSelector from '../../../components/Selectors/OTLocaleSelector';
import OTProviderSelector from '../../../components/Selectors/OTProviderSelector';
import Modal from 'antd/lib/modal/Modal';
import { useUser } from '../../../hooks/userHooks';
import { Role } from '../../../constants/roles';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import type { Provider as ApiProvider } from '../../../types/api.types';

// Extend Day.js with UTC plugin
dayjs.extend(utc);

const weekdayInfo = [
  ['Lunes', 'Monday'],
  ['Martes', 'Tuesday'],
  ['Miercoles', 'Wednesday'],
  ['Jueves', 'Thursday'],
  ['Viernes', 'Friday'],
  ['Sábado', 'Saturday'],
  ['Domingo', 'Sunday']
];

interface PriceData {
  PricTourName?: string;
  PricTour?: string;
  PricTourReference: boolean;
}

const initPrice: PriceData = { PricTourName: '', PricTour: '', PricTourReference: false };

interface DateData {
  DateTour?: Dayjs;
  DateTourHasta?: Dayjs;
  ProvID?: number;
  LocaID?: number;
  HourTourAvailable?: string;
  [key: string]: string | number | boolean | Dayjs | undefined; // Index signature for dynamic properties
}

interface Weekdays {
  enableMonday: boolean;
  hoursMonday: string;
  enableTuesday: boolean;
  hoursTuesday: string;
  enableWednesday: boolean;
  hoursWednesday: string;
  enableThursday: boolean;
  hoursThursday: string;
  enableFriday: boolean;
  hoursFriday: string;
  enableSaturday: boolean;
  hoursSaturday: string;
  enableSunday: boolean;
  hoursSunday: string;
}

interface Locale {
  LocaID: number;
  LocaName: string;
}

interface ModalError {
  show: boolean;
  notInsertedHours?: string[];
}

const DateForm = ({ editing = false }) => {
  const navigate = useNavigate();
  const { dateTourId, tourId } = useParams<{ dateTourId?: string; tourId?: string }>();

  const { user } = useUser();
  const roleId = user?.roleId || 0;

  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<DateData>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [multiple, setMultiple] = useState<boolean>(!editing);
  const [tour, setTour] = useState<{ TourName: string }>({ TourName: 'Cargando...' });
  const [locales, setLocales] = useState<Locale[]>([]);
  const [providers, setProviders] = useState<ApiProvider[]>([]);
  const [prices, setPrices] = useState<PriceData[]>([
    { ...initPrice, PricTourReference: true }
  ]);
  const [modalError, setModalError] = useState<ModalError>({ show: false });
  const [weekdays, setWeekdays] = useState<Weekdays>({
    enableMonday: true, hoursMonday: '',
    enableTuesday: true, hoursTuesday: '',
    enableWednesday: true, hoursWednesday: '',
    enableThursday: true, hoursThursday: '',
    enableFriday: true, hoursFriday: '',
    enableSaturday: false, hoursSaturday: '',
    enableSunday: false, hoursSunday: ''
  });

  useEffect(() => {
    const cargarData = async () => {
      try {
        const t = await getTourById(Number(tourId));
        const l = await getLocales();
        const p = await getProviders();

        setTour(t);
        setLocales(l);
        setProviders(p);

        if (editing && dateTourId) {
          const dateTour = await getDateTourById(Number(dateTourId));
          // Set the provider locale when editing
          if (dateTour.ProvID && p.length && l.length) {
            const prov = p.find(pr => pr.ProvID === dateTour.ProvID);
            if (prov) {
              const nombre = l.find(lo => lo.LocaID === prov.LocaID);
              if (nombre) {
                //setLocaleProvider(nombre.LocaName);
              }
            }
          }
          
          setDatos({ 
            ...dateTour, 
            DateTour: dateTour.DateTour ? dayjs(dateTour.DateTour) : undefined,
            DateTourHasta: dateTour.DateTourHasta ? dayjs(dateTour.DateTourHasta) : undefined
          });
        }
      } catch (error) {
        console.error("Error loading date form data:", error);
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, tourId, dateTourId]);

  const handleChangeProvider = (id: number) => {
    handleChangeAntd('ProvID', id);
    if (id !== undefined && providers.length && locales.length) {
      const prov = providers.find(p => p.ProvID === id);
      if (prov) {
        const nombre = locales.find(l => l.LocaID === prov.LocaID);
        if (nombre) {
          //setLocaleProvider(nombre.LocaName);
        }
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: string | number | boolean | Dayjs | undefined) => setDatos({ ...datos, [n]: v });
  const handleChangeWeekDay = (n: string, v: string | boolean) => setWeekdays({ ...weekdays, [n]: v });

  const changePriceData = (name: string, value: string | boolean, index: number) => {
    const tempPrices = [...prices];
    tempPrices[index] = { ...tempPrices[index], [name]: value };
    setPrices(tempPrices);
  };

  const deletePrice = (i: number) => {
    const tempPrices = prices.filter((_, index) => index !== i);
    setPrices(tempPrices);
  };

  interface DateTourPayload {
  TourID?: number;
  DateTour?: string;
  DateTourHasta?: string;
  ProvID?: number;
  LocaID?: number;
  HourTourAvailable?: number;
  multiple?: boolean;
  weekdays?: Weekdays;
  prices?: PriceData[];
  [key: string]: string | number | boolean | Weekdays | PriceData[] | undefined;
}

const sendForm = async () => {
    // Validate required fields (similar to the JS version)
    if (!datos.DateTour || !datos.DateTour.toString().length) {
      messageApi.warning('Complete todos los campos.');
      return;
    }

    setLoading(true);

    try {
      // Format date with timezone handling similar to the JS version
      const formatDateForAPI = (date: Dayjs) => {
        // Check if date is valid before formatting
        if (!date || !date.isValid()) {
          throw new Error('Invalid date provided');
        }
        // Format in the expected format for the API (similar to the JS version)
        // Set time to 12:00:00 and convert to UTC like the JS version
        return date.hour(12).minute(0).second(0).utc().format('YYYY-MM-DD HH:mm:ss');
      };

      // Prepare data similar to the JavaScript version
      const data: DateTourPayload = {
        TourID: tourId ? Number(tourId) : undefined,
        DateTour: datos.DateTour ? formatDateForAPI(datos.DateTour) : undefined,
        ProvID: datos.ProvID,
        LocaID: datos.LocaID,
        HourTourAvailable: datos.HourTourAvailable ? Number(datos.HourTourAvailable) : undefined,
        multiple
      };

      // Add multiple-specific fields if needed
      if (multiple) {
        data.DateTourHasta = datos.DateTourHasta ? formatDateForAPI(datos.DateTourHasta) : undefined;
        data.weekdays = weekdays;
        data.prices = prices;
      }

      let response;
      if (editing && dateTourId) {
        response = await apiInstance.put('/tours/dates/' + dateTourId, data);
      } else {
        response = await apiInstance.post('/tours/dates', data);
      }
      
      const responseData = response.data;

      if (!multiple && responseData.success) {
        messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la/s fecha/s.');
        if (tourId) {
          navigate(`/tours/${tourId}/settings`);
        }
      }
      else if (multiple && !responseData.success) {
        messageApi.warning(responseData.message);
      }
      else if (multiple && responseData.success) {
        messageApi.success(responseData.message);
        if (responseData.notInsertedHours && responseData.notInsertedHours.length !== 0) {
          setModalError({ show: true, notInsertedHours: responseData.notInsertedHours });
        }
        else if (tourId) {
          navigate(`/tours/${tourId}/settings`);
        }
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      console.error("Error saving date:", error);
      messageApi.error('Error al guardar la fecha');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Tours' },
        { title: tour.TourName },
        { title: 'Fechas' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={<Row>
            <Col md={12}>
              <Title style={{ fontSize: 18 }}>{editing ? 'Editar' : 'Agregar'} Fecha</Title>
            </Col>
            <Col md={12}>
              {!editing
                ? <Switch style={{ float: 'right' }} checkedChildren={<><CalendarOutlined /> Inserción Múltiple</>}
                  unCheckedChildren={<><CalendarOutlined /> Inserción Única</>} checked={multiple}
                  onClick={v => setMultiple(v)}
                />
                : null
              }
            </Col>
          </Row>
          }>
            <Row style={{ paddingBottom: 12 }}>
              <Col md={24} lg={12} style={{ paddingRight: 10 }}>
                <DatePicker placeholder='Desde'
                  value={datos['DateTour']} onChange={v => handleChangeAntd('DateTour', v)}
                  style={{ width: '100%' }} format={dayjsFormatOnlyDate}
                />
              </Col>
              {multiple
                ? <>
                  <Col md={24} lg={12}>
                    <DatePicker placeholder='Hasta'
                      value={datos['DateTourHasta']} onChange={v => handleChangeAntd('DateTourHasta', v)}
                      style={{ width: '100%' }} format={dayjsFormatOnlyDate}
                    />
                  </Col>
                  {roleId == Role.PROVIDER
                    ? null
                    : <Col md={24} lg={12} style={{ paddingTop: 12, paddingRight: 10 }}>
                      {loading
                        ? null
                        : <OTProviderSelector value={datos['ProvID']} onChange={v => handleChangeProvider(v)} style={{ width: '100%' }} />
                      }
                    </Col>
                  }
                  <Col md={24} lg={roleId == Role.ADMIN ? 12 : 24} style={{ paddingTop: 12 }}>
                    <OTLocaleSelector value={datos['LocaID']} onChange={v => handleChangeAntd('LocaID', v)} style={{ width: '100%' }} />
                  </Col>
                  <Col md={24} style={{ paddingTop: 6 }}>
                    <Input placeholder="Plazas por hora (después se pueden editar hora por hora)"
                      name={"HourTourAvailable"} onChange={handleChange} value={datos.HourTourAvailable}
                    />
                  </Col>
                  <Col md={24} style={{ paddingTop: 12 }}><Title style={{ fontSize: 16 }}>Precios del Tour</Title></Col>
                  {prices.map((pric, i) => <React.Fragment key={"precioReference" + i}>
                    <Col lg={10}>
                      <OTInput placeholder='Nombre Precio' value={pric.PricTourName}
                        onChange={e => changePriceData('PricTourName', e.target.value, i)}
                      />
                    </Col>
                    <Col lg={5}>
                      <OTInput placeholder='Precio' value={pric.PricTour}
                        onChange={e => changePriceData('PricTour', e.target.value.replace(',', '.'), i)}
                      />
                    </Col>
                    <Col lg={6} style={{ paddingLeft: 12 }}>
                      <Switch checked={pric.PricTourReference} id={"precioReference" + i}
                        onChange={v => changePriceData('PricTourReference', v, i)}
                      /><label htmlFor={"precioReference" + i} style={{ fontSize: 16, marginLeft: 10 }}>Precio Referencia</label>
                    </Col>
                    <Col md={3}>
                      <Button type="primary" danger onClick={() => deletePrice(i)}><DeleteOutlined /></Button>
                    </Col>
                  </React.Fragment>
                  )}
                  <Col md={24}>
                    <Button onClick={() => setPrices([...prices, { ...initPrice }])}><PlusCircleOutlined /> Agregar Precio</Button>
                  </Col>
                  <Col md={24} style={{ paddingTop: 12 }}><Title style={{ fontSize: 16 }}>Dias de la semana</Title></Col>
                  {weekdayInfo.map((a, i) => <React.Fragment key={i}>
                    <Col xs={12} style={{ paddingTop: 12 }}>
                      <Switch checked={!!weekdays[`enable${a[1]}` as keyof Weekdays]}
                        onChange={v => handleChangeWeekDay(`enable${a[1]}`, v)}
                      /><span style={{ fontSize: 16, marginLeft: 10 }}>{a[0]}</span>
                    </Col>
                    <Col xs={12}>
                      {weekdays[`enable${a[1]}` as keyof Weekdays]
                        ? <OTInput placeholder='Horas: 12:00, 14:00, 19:00' value={weekdays[`hours${a[1]}` as keyof Weekdays] as string || ''}
                          name={`hours${a[1]}`} onChange={e => handleChangeWeekDay(`hours${a[1]}`, e.target.value)}
                        />
                        : null
                      }
                    </Col>
                  </React.Fragment>
                  )}
                </>
                : null
              }
            </Row>

            <Button style={{ float: 'right' }} type='primary'
              onClick={sendForm} loading={loading}
            >
              <SaveOutlined />Guardar Datos
            </Button>
          </Card>
        </Col>
      </Row>
      <Modal open={modalError.show} // Use 'open' instead of 'visible' for newer versions of Ant Design
        title="Errores de Inserción"
        onCancel={() => setModalError({ show: false })}
        footer={[<Button onClick={() => setModalError({ show: false })}>OK</Button>]}
      >
        {modalError.show && modalError.notInsertedHours ? modalError.notInsertedHours.map((err, i) =>
          <React.Fragment key={i}><span>{i + 1}. {err}</span><br /></React.Fragment>
        ) : null}
      </Modal>
    </>
  );
};

export default DateForm;