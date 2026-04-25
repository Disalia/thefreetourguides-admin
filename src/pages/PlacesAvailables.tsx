import { PlusCircleOutlined, SearchOutlined, StopOutlined } from "@ant-design/icons";
import { Button, Col, Input, Row, Table, DatePicker, Spin, App } from "antd";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { formatOnlyDate, dayjsFormatOnlyDate, dayjsFormatMySQLDate } from "../constants/dates";
import { mySQLToFormat } from "../utils/dates.utils";
import { getHourToursByQueries, updateHourTourById } from "../providers/hourTours.providers";
import { tourUrlProvider } from "../providers/urls.providers";
import { useFilters } from "../hooks/useFilters";
import OTTableActions from "../components/OTTableActions";
import OTConfirmation from "../components/OTConfirmation";
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

// Extended HourTour interface for places available
interface HourTour {
  TourID: number;
  TourName: string;
  TourSlug: string;
  TourMainPhoto: string;
  TourBigPhoto: string;
  TourDuration: number;
  TourDirection: string;
  TourLat: string;
  TourLng: string;
  TourIsEnabled: null | boolean;
  CityID: number;
  TourOrderPos: number;
  TourCloseMinsBefore: number;
  TourAskAssistantInfo: number;
  AskTourID: null | number;
  TourType: number;
  DateTour: string;
  HourTourID: number;
  HourTour: string;
  HourTourRollCalled: number;
  HourTourAvailable: number;
  DateTourID: number;
  LocaID: number;
  ProvID: number;
  LocaName: string;
  LocaI18nCode: string;
  used: string;
  notUsed: string;
  [key: string]: string | number | boolean | null | undefined; // Index signature for dynamic properties
}

const PlacesAvaiables = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const [hourTours, setHourTours] = useState<HourTour[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(false);
  const [query, setQuery] = useState<string>('');
  const [startDate, setStartDate] = useState<Dayjs | null>(null);
  const [endDate, setEndDate] = useState<Dayjs | null>(null);
  const [firstLoad, setFirstLoad] = useState<boolean>(true);

  const [actionId, setActionId] = useState<number>(-1);
  const [actionData, setActionData] = useState<HourTour>({} as HourTour);
  const [showAskClose, setShowAskClose] = useState<boolean>(false);

  const { filters, setFilters } = useFilters();

  const loadFiltersPersistent = useCallback(() => {
    if (filters && typeof filters === 'object' && 'pA' in filters) {
      const pAFilters = filters.pA as Record<string, unknown>;
      if (pAFilters.startDate !== undefined && typeof pAFilters.startDate === 'number') setStartDate(dayjs.unix(pAFilters.startDate));
      if (pAFilters.endDate !== undefined && typeof pAFilters.endDate === 'number') setEndDate(dayjs.unix(pAFilters.endDate));
      if (pAFilters.query !== undefined && typeof pAFilters.query === 'string') setQuery(pAFilters.query);
    }
    setFirstLoad(false);
    setUpdate(true);
  }, [filters]);

  useEffect(() => {
    const cargarData = async () => {
      if (firstLoad) {
        loadFiltersPersistent();
      } else if (update) {
        const data: Record<string, string> = { search: query };

        if (startDate && endDate) {
          data.start = startDate.format(dayjsFormatMySQLDate);
          data.end = endDate.format(dayjsFormatMySQLDate);
        }

        try {
          const ht = await getHourToursByQueries(data);
          setHourTours(ht as unknown as HourTour[]);
        } catch (error) {
          console.error("Error loading hour tours:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  }, [update, endDate, startDate, query, firstLoad, loadFiltersPersistent]);

  useEffect(() => {
    setFilters((f: Record<string, unknown> | undefined) => ({ ...f, pA: { ...(f?.pA as Record<string, unknown>), query } }));
  }, [query, setFilters]);

  const handleCloseAvaiable = async () => {
    setLoading(true);

    const id = 'close-' + actionId;
    message.loading({ content: 'Cerrando Disponibilidad...', key: id });

    try {
      await updateHourTourById(actionId.toString(), { HourTourAvailable: parseInt(actionData.used) });

      message.success({ content: 'Disponibilidad Cerrada', key: id });
    } catch (error) {
      console.error("Error closing availability:", error);
      message.error({ content: 'Error cerrando disponibilidad', key: id });
    } finally {
      setActionData({} as HourTour);
      setActionId(-1);
      setShowAskClose(false);
      setUpdate(true);
      setLoading(false);
    }
  };

  return (
    <>
      <OTConfirmation
        visible={showAskClose}
        title="Cerrar Disponibilidad"
        onOk={handleCloseAvaiable}
        onCancel={async () => setShowAskClose(false)}
      >
        ¿Está seguro que desea cerrar la disponibilidad para {mySQLToFormat(actionData.DateTour, formatOnlyDate)} {actionData.HourTour?.substring(11, 16)}? Puede agregar plazas disponibles más tarde si lo desea.
      </OTConfirmation>
      <Row>
        <Col lg={24} xl={22} xxl={20}>
          <Row>
            <Col md={24} lg={12} style={{ marginBottom: 10 }}>
              Places Available [Limit 100] {update ? <>|&nbsp;&nbsp;<Spin />&nbsp;&nbsp;Loading</> : null}
            </Col>
            <Col md={24} lg={12} style={{ marginBottom: 10 }}>
              <Button type="primary" icon={<PlusCircleOutlined />}
                style={{ float: 'right' }}
                onClick={() => message.info('Vaya a Tours > Ver Horarios > Agregar Fecha/s')}
              >Abrir Plazas</Button>
            </Col>
          </Row>
        </Col>
        <Col lg={24} xl={22} xxl={20}>
          <form onSubmit={e => { e.preventDefault(); setUpdate(true) }}>
            <Row>
              <Col lg={11}>
                <Input placeholder="Search Free Text (First Name, Last Name, Email, Tour...)" value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </Col>
              <Col lg={10}>
                <DatePicker.RangePicker
                  style={{ width: '100%' }} value={startDate && endDate ? [startDate, endDate] : null}
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      setStartDate(dates[0]);
                      setEndDate(dates[1]);
                    } else {
                      setStartDate(null);
                      setEndDate(null);
                    }
                  }}
                  format={dayjsFormatOnlyDate}
                />
              </Col>
              <Col lg={3}>
                <Button type='primary' htmlType='submit' style={{ width: '100%' }}><SearchOutlined />Search</Button>
              </Col>
            </Row>
          </form>
        </Col>
        <Col lg={24} xl={22} xxl={20}>
          <Table rowKey={'HourTourID'} columns={[
            { title: "ID ", dataIndex: 'HourTourID' },
            {
              title: "Fecha", render: (t: HourTour) => mySQLToFormat(t.DateTour, formatOnlyDate) + ' ' + t.HourTour?.substring(11, 16)
            },
            {
              title: "Tour", render: (t: HourTour) => <a href={tourUrlProvider(t.TourSlug)} target="_blank" rel="noopener noreferrer">{t.TourName}</a>
            },
            { title: "Idioma", dataIndex: "LocaName" },
            {
              title: "Plazas", dataIndex: 'HourTourAvailable',
              sorter: (a, b) => a.HourTourAvailable - b.HourTourAvailable
            },
            { title: "Usadas", dataIndex: 'used', sorter: (a, b) => parseInt(a.used) - parseInt(b.used) },
            { title: "Disponibles", dataIndex: 'notUsed', sorter: (a, b) => parseInt(a.notUsed) - parseInt(b.notUsed) },
            {
              title: "Cerrar", render: (t: HourTour) => <Button type="primary"
                icon={<StopOutlined />} onClick={() => { setActionId(t.HourTourID); setActionData(t); setShowAskClose(true) }}
              >Cerrar Plazas</Button>
            },
            {
              title: "Acciones", render: (t: HourTour) => <OTTableActions
                onEdit={() => navigate(`/placesAvailables/${t.HourTourID}/edit`)}
              />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={hourTours} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default PlacesAvaiables;