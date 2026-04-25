import { Breadcrumb, Button, Card, Col, DatePicker, Row, Statistic } from "antd";
import { ArrowRightOutlined, BookOutlined, EuroCircleOutlined, ReloadOutlined, TeamOutlined } from "@ant-design/icons";
import { green, blue } from '@ant-design/colors';
import { Link } from 'react-router-dom';
import { dayjsFormatOnlyDate } from "../../constants/dates";
import dayjs from 'dayjs';
import { useEffect, useState } from "react";
import { getEarningsExpectedBetweenDates, getFavoriteToursBetweenDates, getTotalOrdersAndTravellersBetweenDates, getTotalSubtotalAndDiscountBetweenDates } from "../../providers/stats.providers";
import OTSelect from "../../components/common/OTSelect";

interface Stats {
  favTour: {
    TourID?: number;
    TourName?: string;
  };
  totals: {
    total?: number;
    subtotal?: number;
    discounted?: number;
  };
  orders: {
    orders?: number;
    travellers?: number;
  };
  earnings: number;
}

const DashboardAdmin = () => {
  const [startDate, setStartDate] = useState<dayjs.Dayjs>(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState<dayjs.Dayjs>(dayjs());

  const [update, setUpdate] = useState<boolean>(true);

  const [stats, setStats] = useState<Stats>({
    favTour: {},
    totals: {},
    orders: {},
    earnings: 0
  });

  const [byContentOrder, setByContentOrder] = useState<string>('0');

  useEffect(() => {
    const loadData = async () => {
      if (update) {
        const stringStartDate = startDate.format('YYYY-MM-DD');
        const stringEndDate = endDate.format('YYYY-MM-DD');

        try {
          const earnings = await getEarningsExpectedBetweenDates(stringStartDate, stringEndDate, parseInt(byContentOrder));
          const totals = await getTotalSubtotalAndDiscountBetweenDates(stringStartDate, stringEndDate, parseInt(byContentOrder));
          const orders = await getTotalOrdersAndTravellersBetweenDates(stringStartDate, stringEndDate, parseInt(byContentOrder));
          const favTour = (await getFavoriteToursBetweenDates(stringStartDate, stringEndDate, parseInt(byContentOrder)))[0];

          setStats({
            totals: totals || {},
            orders: orders || {},
            favTour: favTour || {},
            earnings: earnings || 0
          });
        } catch (error) {
          console.error("Error loading dashboard data:", error);
        }

        setUpdate(false);
      }
    };
    loadData();
  }, [update, startDate, endDate, byContentOrder]);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Dashboard' }]} />
      <Row>
        <Col span={24} lg={7} xl={6} xxl={4}>
          <OTSelect value={byContentOrder} onChange={v => setByContentOrder(v)}
            style={{ marginBottom: 12, width: '100%' }}>
            <OTSelect.Option value="0">Fecha Orden</OTSelect.Option>
            <OTSelect.Option value="1">Fecha Contenido Orden</OTSelect.Option>
          </OTSelect>
        </Col>
        <Col span={24} lg={11} xl={9} xxl={6}>
          <DatePicker.RangePicker
            format={dayjsFormatOnlyDate}
            value={[startDate, endDate]}
            onChange={(dates) => {
              if (dates?.[0]) setStartDate(dates?.[0]);
              if (dates?.[1]) setEndDate(dates?.[1]);
            }}
            style={{ marginBottom: 12, width: "100%" }}
          />
        </Col>
        <Col span={24} lg={4} xl={3} xxl={2}>
          <Button onClick={() => setUpdate(true)} style={{ width: '100%', marginBottom: 12 }}
            type="primary" icon={<ReloadOutlined />}
          >Filtrar</Button>
        </Col>
      </Row>
      <Row style={{ marginLeft: -6, marginRight: -6 }}>
        <Col span={24} lg={12} xl={8} xxl={6} style={{ padding: 6 }}>
          <Card>
            <Statistic
              title="Previsión de Ganancias"
              value={stats.earnings ?? 0}
              decimalSeparator=","
              groupSeparator="."
              precision={2}
              prefix={<EuroCircleOutlined />}
              suffix="€"
              valueStyle={{ color: green[6] }}
              style={{ marginBottom: 0 }}
            />
          </Card>
        </Col>
        <Col span={24} lg={12} xl={8} xxl={6} style={{ padding: 6 }}>
          <Card>
            <Statistic
              title="Facturado"
              value={stats.totals.total ?? 0}
              decimalSeparator=","
              groupSeparator="."
              precision={2}
              prefix={<EuroCircleOutlined />}
              suffix="€"
              valueStyle={{ color: green[4] }}
              style={{ marginBottom: 0 }}
            />
            <span style={{ fontSize: 12 }}>
              Subtotal: {parseFloat(String(stats.totals.subtotal || 0)).toFixed(2)}€
              &nbsp; | &nbsp;
              Descuentos: {Math.abs(parseFloat(String(stats.totals.discounted || 0))).toFixed(2)}€
            </span>
          </Card>
        </Col>
        <Col span={24} lg={12} xl={8} xxl={6} style={{ padding: 6 }}>
          <Card>
            <Statistic
              title="Reservas"
              value={stats.orders.orders ?? 0}
              prefix={<BookOutlined />}
              decimalSeparator=","
              groupSeparator="."
              valueStyle={{ fontSize: 20, color: blue[5] }}
              style={{ marginBottom: 0 }}
            />
          </Card>
        </Col>
        <Col span={24} lg={12} xl={8} xxl={6} style={{ padding: 6 }}>
          <Card>
            <Statistic
              title="Viajeros"
              value={stats.orders.travellers ?? 0}
              prefix={<TeamOutlined />}
              decimalSeparator=","
              groupSeparator="."
              valueStyle={{ fontSize: 20 }}
              style={{ marginBottom: 0 }}
            />
          </Card>
        </Col>
        <Col span={24} lg={12} xl={8} xxl={6} style={{ padding: 6 }}>
          <Card>
            <Statistic
              title="Tour Más Vendido"
              value={stats.favTour.TourID ? (`${stats.favTour.TourName} (ID: ${stats.favTour.TourID})`) : '---'}
              valueStyle={{ fontSize: 20 }}
              style={{ marginBottom: 0 }}
            />
            <Link to={`/stats/favTours?s=${startDate.format('YYYY-MM-DD')}&e=${endDate.format('YYYY-MM-DD')}&bCO=${String(byContentOrder)}`}
              style={{ float: 'right', textDecoration: 'underline' }}>
              Tours Más Vendidos
              &nbsp;<ArrowRightOutlined />
            </Link>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default DashboardAdmin;