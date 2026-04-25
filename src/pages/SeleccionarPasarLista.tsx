import { OrderedListOutlined } from '@ant-design/icons';
import { Button, Card, Col, Row } from 'antd'
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OTSelect from '../components/common/OTSelect';
import OTTourSelector from '../components/Selectors/OTTourSelector'
import { formatOnlyDate } from '../constants/dates';
import { getDateTours } from '../providers/apis.providers';
import { getHourTours, type GetHourTours } from '../providers/hourTours.providers';
import { mySQLToFormat, dateWithUTC0 } from '../utils/dates.utils';
import { startOfDay } from 'date-fns';
import { useUser } from '../hooks/userHooks';
import { Role } from '../constants/roles';

interface DateTour {
  DateTourID: number;
  DateTour: string;
}

const SeleccionarPasarLista = () => {
  const navigate = useNavigate();

  const { user } = useUser();
  const roleId = user?.roleId || 0;

  const [tourId, setTourId] = useState<number | undefined>(undefined);

  const [dates, setDates] = useState<DateTour[]>([]);
  const [lastDatesAPI, setLastDatesAPI] = useState<DateTour[]>([]);
  const [dateId, setDateId] = useState<number>(-1);

  const [hours, setHours] = useState<GetHourTours[]>([]);
  const [hourId, setHourId] = useState<number>(-1);

  useEffect(() => {
    const cargarData = async () => {
      if (tourId !== undefined) {
        try {
          const d = await getDateTours(Number(tourId));

          if (d.length) {
            let indexToday = -1;
            let unixBefore = 0;
            for (let i = 0; i < d.length && indexToday == -1; i++) {
              const date = dateWithUTC0(d[i].DateTour);
              const today = new Date();
              const unixDate = startOfDay(date).getTime();
              const unixToday = startOfDay(today).getTime();
              if (unixDate == unixToday || (unixBefore >= unixToday && unixDate <= unixToday)) {
                indexToday = i;
              }
              unixBefore = unixDate;
            }

            indexToday = indexToday == -1 ? d.length - 1 : indexToday;

            setLastDatesAPI([...d]);
            setDateId(d[indexToday].DateTourID);
            setDates(d);
          } else {
            setDateId(-1);
            setDates([]);
            setHourId(-1);
            setHours([]);
          }
        } catch (error) {
          console.error("Error loading dates:", error);
        }
      }
    };
    cargarData();
  }, [tourId]);

  useEffect(() => {
    const cargarData = async () => {
      if (dateId != -1) {
        try {
          const h = await getHourTours(dateId.toString());
          if (h.length > 0) {
            setHourId(h[0].HourTourID);
            setHours(h);
          }
        } catch (error) {
          console.error("Error loading hours:", error);
        }
      }
    };
    cargarData();
  }, [dateId]);

  const handleSearchDates = (v: string) => {
    if (v.length == 0)
      setDates(lastDatesAPI);
    else {
      const newDates: DateTour[] = [];
      for (let i = 0; i < lastDatesAPI.length; i++) {
        if (mySQLToFormat(lastDatesAPI[i].DateTour, formatOnlyDate).toLowerCase().includes(v.toLowerCase()))
          newDates.push(lastDatesAPI[i]);
      }
      setDates(newDates);
    }
  };

  return (
    <>
      <Row>
        <Col md={24} lg={16} xl={12} xxl={8}>
          <Card title={"Seleccionar Hora"}>
            <Row>
              <Col span={24}>
                <OTTourSelector style={{ width: '100%' }}
                  onChange={v => setTourId(v)} value={tourId}
                  provId={roleId == Role.PROVIDER}
                />
              </Col>
              <Col span={24} style={{ paddingTop: 12 }}>
                <OTSelect value={dateId != -1 ? dateId : undefined} onChange={v => setDateId(Number(v))} style={{ width: '100%' }}
                  showSearch onSearch={v => handleSearchDates(v)} filterOption={false}
                >
                  {dates.map(d =>
                    <OTSelect.Option key={d.DateTourID} value={d.DateTourID}>{mySQLToFormat(d.DateTour, formatOnlyDate)}</OTSelect.Option>
                  )}
                </OTSelect>
              </Col>
              <Col span={24} style={{ paddingTop: 12 }}>
                <OTSelect value={hourId != -1 ? hourId : undefined} onChange={v => setHourId(Number(v))} style={{ width: '100%' }} >
                  {hours.map(d =>
                    <OTSelect.Option key={d.HourTourID} value={d.HourTourID}>{d.HourTour.substring(11, 16)} | {d.ProvName} | {d.LocaName}</OTSelect.Option>
                  )}
                </OTSelect>
              </Col>
              <Col span={24} style={{ paddingTop: 12 }}>
                <Button type='primary' style={{ float: 'right' }}
                  onClick={() => navigate(`/rollcall/${hourId}`)}
                ><OrderedListOutlined />&nbsp;Pasar Lista</Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default SeleccionarPasarLista;