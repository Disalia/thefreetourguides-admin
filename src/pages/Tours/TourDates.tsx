import { CalendarOutlined, PlusCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { Button, Col, DatePicker, message, Row, Table } from "antd";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { formatOnlyDate, dayjsFormatOnlyDate, dayjsFormatMySQLDate } from "../../constants/dates";
import { deleteDateTourById, getDateTours } from "../../providers/apis.providers";
import { useFilters } from "../../hooks/useFilters";
import OTLimitSelector from "../../components/Selectors/OTLimitSelector";
import { queryLimits } from "../../constants/queryLimits.constants";
import { Role } from "../../constants/roles";
import { useUser } from "../../hooks/userHooks";
import { Dayjs } from 'dayjs';
import { mySQLToFormat, unixToDate } from "../../utils/dates.utils";
import dayjs from 'dayjs';

interface DateTour {
  DateTourID: number;
  DateTour: string; // This is a date string that will be formatted
  TourID: number;
}

const TourDates = () => {
  const navigate = useNavigate();
  const { filters, setFilters } = useFilters();

  const { user } = useUser();
  const roleId = user?.roleId || 0;

  const [firstLoad, setFirstLoad] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(false);

  const { tourId } = useParams<{ tourId?: string }>();
  const [loading, setLoading] = useState<boolean>(false);
  const [fechas, setFechas] = useState<DateTour[]>([]);
  const [startDate, setStartDate] = useState<Dayjs | undefined>(undefined);
  const [endDate, setEndDate] = useState<Dayjs | undefined>(undefined);
  const [limit, setLimit] = useState<number>(queryLimits[0]);

  const loadFiltersPersistent = useCallback(() => {
    if (filters) {
      if (filters?.tourDates && typeof filters.tourDates === 'object' && 'startDate' in filters.tourDates && filters.tourDates.startDate !== undefined) 
        setStartDate(dayjs(unixToDate(filters.tourDates.startDate as number)));
      if (filters?.tourDates && typeof filters.tourDates === 'object' && 'endDate' in filters.tourDates && filters.tourDates.endDate !== undefined) 
        setEndDate(dayjs(unixToDate(filters.tourDates.endDate as number)));
      if (filters.tD && typeof filters.tD === 'object' && 'limit' in filters.tD && filters.tD.limit !== undefined) 
        setLimit(filters.tD.limit as number);
    }
    setFirstLoad(false);
    setUpdate(true);
  }, [filters]);

  useEffect(() => {
    const loadData = async () => {
      if (firstLoad) {
        loadFiltersPersistent();
      } else if (update) {
        let start = undefined;
        let end = undefined;

        setLoading(true);

        if (startDate && endDate) {
          start = startDate.format(dayjsFormatMySQLDate);
          end = endDate.format(dayjsFormatMySQLDate);
        }
        try {
          const f = await getDateTours(Number(tourId), start, end, limit);
          setFechas(f);
        } catch (error) {
          console.error("Error loading date tours:", error);
        }
        setUpdate(false);
        setLoading(false);
      }
    };
    loadData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update]);

  const eliminarFecha = async (id: number) => {
    try {
      const success = await deleteDateTourById(id);
      if (success) setUpdate(true);
      else message.error('Error eliminando la fecha.');
    } catch (error) {
      console.error("Error deleting date tour:", error);
      message.error("Failed to delete date");
    }
  };

  useEffect(() => {
    if (setFilters && filters) {
      const tourDates = filters.tourDates && typeof filters.tourDates === 'object' ? filters.tourDates : {};
      setFilters({ ...filters, tourDates: { ...tourDates, limit } });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit]);

  const handleChangeDate = (v: [Dayjs, Dayjs] | null) => {
    const tD = { limit, startDate: undefined as number | undefined, endDate: undefined as number | undefined };
    if (v != null) {
      setStartDate(v[0]);
      setEndDate(v[1]);

      tD.startDate = v[0].unix();
      tD.endDate = v[1].unix();
    } else {
      setStartDate(undefined);
      setEndDate(undefined);
    }

    if (setFilters && filters) {
      setFilters({ ...filters, tourDates: tD });
    }
  };

  // Define columns conditionally based on role
  const columns = [
    { title: "ID", dataIndex: 'DateTourID' },
    { title: "Fecha", render: (t: DateTour) => mySQLToFormat(t.DateTour, formatOnlyDate) },
    roleId == Role.PROVIDER ? {
      title: "Horas",
      render: (dT: DateTour) => <Button icon={<CalendarOutlined />}
        onClick={() => navigate(`/tours/${tourId}/dates/${dT.DateTourID}/hours`)}
      >Ver Horas</Button>
    } : {},
    roleId == Role.ADMIN ? {
      title: "Acciones", render: (g: DateTour) => <OTTableActions
        onCalendar={() => navigate('/tours/' + g.TourID + '/dates/' + g.DateTourID + '/hours/')}
        onEdit={() => navigate('/tours/' + g.TourID + '/dates/' + g.DateTourID + '/edit')}
        onDelete={() => eliminarFecha(g.DateTourID)}
      />
    } : {}
  ].filter(col => Object.keys(col).length > 0); // Remove empty column objects

  return (
    <>
      <Row>
        <Col md={24} style={{ marginTop: 10 }}>
          <Table rowKey={'DateTourID'} size={"middle"} title={() => (
            <>
              <Row>
                <Col md={24} style={{ marginBottom: 10 }}>
                  <Button type='primary' style={{ float: 'right', marginTop: -2 }}
                    onClick={() => navigate('/tours/' + tourId + '/dates/add')}
                  ><PlusCircleOutlined />Agregar Fecha/s</Button>
                </Col>
                <Col md={24}>
                  <form onSubmit={e => { e.preventDefault(); setUpdate(true) }}>
                    <Row>
                      <Col md={16}>
                        <DatePicker.RangePicker style={{ width: '100%' }} value={[startDate, endDate]}
                          format={dayjsFormatOnlyDate} onChange={(dates) => handleChangeDate(dates as [Dayjs, Dayjs] | null)} />
                      </Col>
                      <Col lg={4}>
                        <OTLimitSelector onChange={setLimit} value={limit} style={{ width: '100%' }} />
                      </Col>
                      <Col md={4}>
                        <Button type={'primary'} htmlType='submit' style={{ width: '100%' }}
                          icon={<SearchOutlined />}>Buscar</Button>
                      </Col>
                    </Row>
                  </form>
                </Col>
              </Row>
            </>
          )} columns={columns} locale={{ emptyText: 'No hay registros' }} dataSource={fechas} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default TourDates;