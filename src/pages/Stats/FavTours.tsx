import { ReloadOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Card, Col, DatePicker, Row, Table } from "antd";
import queryString from "query-string";
import { useEffect, useState } from "react";
import { dayjsFormatOnlyDate, dayjsFormatMySQLDate } from "../../constants/dates";
import { getFavoriteToursBetweenDates } from "../../providers/stats.providers";
import { Link } from "react-router-dom";
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import OTSelect from "../../components/common/OTSelect";

interface FavTour {
  TourID: number;
  TourName: string;
  travellers: number;
}

const FavTours = () => {
  const { s, e, bCO } = queryString.parse(window.location.search);

  const [startDate, setStartDate] = useState<Dayjs>(dayjs(s as string).add(3, "hour"));
  const [endDate, setEndDate] = useState<Dayjs>(dayjs(e as string));
  const [byContentOrder, setByContentOrder] = useState<number>(parseInt(bCO as string) || 0);

  const [favTours, setFavTours] = useState<FavTour[]>([]);

  const [update, setUpdate] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      if (update) {
        try {
          const fT = await getFavoriteToursBetweenDates(
            startDate.format(dayjsFormatMySQLDate),
            endDate.format(dayjsFormatMySQLDate),
            byContentOrder
          );

          // Convert Record<string, unknown>[] to FavTour[]
          const convertedFT: FavTour[] = fT.map(item => ({
            TourID: typeof item.TourID === 'number' ? item.TourID : 0,
            TourName: typeof item.TourName === 'string' ? item.TourName : '',
            travellers: Number(item.travellers)
          }));
          setFavTours(convertedFT);
        } catch (error) {
          console.error("Error loading favorite tours:", error);
        }
        setUpdate(false);
      }
    };
    loadData();
  }, [update, startDate, endDate, byContentOrder]);

  return (
    <>
      <Breadcrumb items={[
        { title: 'Dashboard' },
        { title: 'Favoritos' }
      ]} />
      <Row>
        <Col md={24} lg={18} xl={12}>
          <Card title='Tours Favoritos' styles={{ body: { padding: 0 } }}>
            <OTSelect value={byContentOrder} onChange={v => setByContentOrder(v)}
              style={{ marginBottom: 12, width: "100%" }}
            >
              <OTSelect.Option value={0}>Fecha Orden</OTSelect.Option>
              <OTSelect.Option value={1}>Fecha Contenido Orden</OTSelect.Option>
            </OTSelect>
            <DatePicker.RangePicker
              format={dayjsFormatOnlyDate}
              value={[startDate, endDate]}
              onChange={(dates) => {
                if (dates?.[0]) setStartDate(dates?.[0]);
                if (dates?.[1]) setEndDate(dates?.[1]);
              }}
              style={{ marginBottom: 12, width: "75%" }}
            />
            <Button onClick={() => setUpdate(true)} style={{ width: '25%', marginBottom: 12 }}
              type="primary" icon={<ReloadOutlined />}
            >Filtrar</Button>
            <Table
              rowKey={'TourID'}
              columns={[
                { title: 'Viajeros', dataIndex: 'travellers', key: 'TourID' },
                { title: 'Nombre', render: (t: FavTour) => <Link to={`/tours/${t.TourID}/edit`}>{t.TourName} | ID: {t.TourID}</Link> },
              ]}
              dataSource={favTours}
            />
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default FavTours;