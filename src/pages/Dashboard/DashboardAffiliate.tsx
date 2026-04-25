import { Breadcrumb, Button, Card, Col, DatePicker, Row, Statistic, Table } from "antd";
import { EuroCircleOutlined, ReloadOutlined, TeamOutlined } from "@ant-design/icons";
import { green } from '@ant-design/colors';
import { dayjsFormatOnlyDate } from "../../constants/dates";
import dayjs from 'dayjs';
import { useEffect, useState } from "react";
import OTAffiliateSelector from "../../components/Selectors/OTAffiliateSelector";
import { getGeneratedComissions } from "../../providers/affiliates.providers";
import { useUser } from "../../hooks/userHooks";
import { Role } from "../../constants/roles";
import { useParams } from "react-router-dom";

const DashboardAffiliate = () => {
  interface Comission {
    total?: number;
    paidTravellers?: number;
    freeTourTravellers?: number;
    summary?: {
      travellers: number;
      date: string;
      tourName: string;
      totalGenerated: number;
    }[];
  }
  const { affiId: pAffiId } = useParams<{ affiId?: string }>();

  const [startDate, setStartDate] = useState<dayjs.Dayjs>(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState<dayjs.Dayjs>(dayjs());

  const { user } = useUser();
  const roleId = user?.roleId || 0;

  const [update, setUpdate] = useState<boolean>(false);

  const [affiId, setAffiId] = useState<number>();

  const [comissions, setComissions] = useState<Comission>({} as Comission);

  useEffect(() => {
    if (roleId == Role.ADMIN) {
      setAffiId(parseInt(pAffiId || '0'));
    }
    setUpdate(true);
  }, [roleId, pAffiId]);

  useEffect(() => {
    const loadData = async () => {
      if (update && affiId) {
        const stringStartDate = startDate.format('YYYY-MM-DD');
        const stringEndDate = endDate.format('YYYY-MM-DD');

        try {
          const c = await getGeneratedComissions(affiId, stringStartDate, stringEndDate);
          setComissions(c);
        } catch (error) {
          console.error("Error loading dashboard data:", error);
        }

        setUpdate(false);
      }
    };
    loadData();
  }, [update, startDate, endDate, affiId]);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: roleId == Role.ADMIN ? 'Info Afiliados' : 'Dashboard Afiliados' }
      ]} />
      <Row>
        <Col span={24} xl={18} xxl={14}>
          <Row>
            {roleId != Role.ADMIN
              ? <Col span={24} lg={6}>
                <OTAffiliateSelector value={affiId} onChange={setAffiId} style={{ width: "100%" }} />
              </Col>
              : <></>
            }
            <Col span={24} lg={roleId != Role.ADMIN ? 12 : 18}>
              <DatePicker.RangePicker
                format={dayjsFormatOnlyDate}
                value={[startDate, endDate]}
                onChange={(dates) => {
                  if (dates?.[0]) setStartDate(dates?.[0]);
                  if (dates?.[1]) setEndDate(dates?.[1]);
                }} style={{ marginBottom: 12, width: "100%" }}
              />
            </Col>
            <Col span={24} lg={6}>
              <Button onClick={() => setUpdate(true)} style={{ marginBottom: 12, width: "100%" }}
                type="primary" icon={<ReloadOutlined />}
              >Filtrar</Button>
            </Col>
          </Row>
        </Col>
      </Row>
      <Row style={{ marginLeft: -6, marginRight: -6 }}>
        <Col span={24} lg={12} xl={8} xxl={6} style={{ padding: 6 }}>
          <Card>
            <Statistic
              title="Comisiones Generadas"
              value={comissions.total ?? 0}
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
              title="Viajeros Pago"
              value={comissions.paidTravellers}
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
              title="Viajeros Free Tour"
              value={comissions.freeTourTravellers}
              prefix={<TeamOutlined />}
              decimalSeparator=","
              groupSeparator="."
              valueStyle={{ fontSize: 20 }}
              style={{ marginBottom: 0 }}
            />
          </Card>
        </Col>
      </Row>
      <Row>
        <Col span={24} lg={24} xl={18} xxl={14} style={{ paddingTop: 12 }}>
          <Table rowKey={(c) => `${c.tourName}-${new Date(c.date).toLocaleDateString()}`} columns={[
            { title: 'Viajeros', dataIndex: 'travellers', key: 'travellers' },
            { title: 'Fecha', render: (c) => new Date(c.date).toLocaleDateString() },
            { title: 'Tour - Tipo', dataIndex: 'tourName' },
            { title: 'Comisionado', render: (c) => c.totalGenerated.toFixed(2) + '€' },
          ]} dataSource={comissions.summary} />
        </Col>
      </Row>
    </>
  );
};

export default DashboardAffiliate;