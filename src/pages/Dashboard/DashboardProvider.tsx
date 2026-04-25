import { Breadcrumb, Button, Card, Col, DatePicker, Row, Statistic } from "antd";
import { ArrowRightOutlined, BookOutlined, EyeInvisibleOutlined, EyeOutlined, ReloadOutlined, TeamOutlined } from "@ant-design/icons";
import { green, blue, red } from '@ant-design/colors';
import { Link } from 'react-router-dom';
import { dayjsFormatOnlyDate } from "../../constants/dates";
import dayjs from 'dayjs';
import { useEffect, useState } from "react";
import { getFavoriteToursBetweenDates, getTotalAssistancesBetweenDates, getTotalOrdersAndTravellersBetweenDates } from "../../providers/stats.providers";

interface Stats {
  favTour: {
    TourID?: number;
    TourName?: string;
  };
  assistances: {
    showed?: number;
    notShowed?: number;
  };
  orders: {
    orders?: number;
    travellers?: number;
  };
}

const DashboardProvider = () => {
  const [startDate, setStartDate] = useState<dayjs.Dayjs>(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState<dayjs.Dayjs>(dayjs());

  const [update, setUpdate] = useState<boolean>(true);

  const [stats, setStats] = useState<Stats>({
    favTour: {},
    assistances: {},
    orders: {},
  });

  useEffect(() => {
    const loadData = async () => {
      if (update) {
        const stringStartDate = startDate.format('YYYY-MM-DD');
        const stringEndDate = endDate.format('YYYY-MM-DD');

        try {
          const orders = await getTotalOrdersAndTravellersBetweenDates(stringStartDate, stringEndDate, 0);
          const favTour = (await getFavoriteToursBetweenDates(stringStartDate, stringEndDate, 0))[0];
          const assistances = await getTotalAssistancesBetweenDates(stringStartDate, stringEndDate);

          setStats({
            orders: orders || {},
            favTour: favTour || {},
            assistances: assistances || {},
          });
        } catch (error) {
          console.error("Error loading dashboard data:", error);
        }

        setUpdate(false);
      }
    };
    loadData();
  }, [update, startDate, endDate]);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Dashboard' }]} />
      <Row>
        <Col span={24} lg={12} xl={10} xxl={7}>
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
        <Col span={24} lg={6} xl={4} xxl={3}>
          <Button onClick={() => setUpdate(true)} style={{ width: '100%', marginBottom: 12 }}
            type="primary" icon={<ReloadOutlined />}
          >Filtrar</Button>
        </Col>
      </Row>
      <Row style={{ marginLeft: -6, marginRight: -6 }}>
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
              title="Shows"
              value={stats.assistances.showed ?? 0}
              prefix={<EyeOutlined />}
              decimalSeparator=","
              groupSeparator="."
              valueStyle={{ fontSize: 20, color: green[5] }}
              style={{ marginBottom: 0 }}
            />
          </Card>
        </Col>
        <Col span={24} lg={12} xl={8} xxl={6} style={{ padding: 6 }}>
          <Card>
            <Statistic
              title="Not Shows"
              value={stats.assistances.notShowed ?? 0}
              prefix={<EyeInvisibleOutlined />}
              decimalSeparator=","
              groupSeparator="."
              valueStyle={{ fontSize: 20, color: red[5] }}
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
            <Link to={`/stats/favTours?s=${startDate.toISOString().split('T')[0]}&e=${endDate.toISOString().split('T')[0]}`}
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

export default DashboardProvider;