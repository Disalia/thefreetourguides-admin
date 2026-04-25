import { Breadcrumb, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OTTableActions from "../components/OTTableActions";
import { formatFullDate, } from "../constants/dates";
import { mySQLToFormat } from "../utils/dates.utils";
import { getCancelAsks } from "../providers/cancelAsks.providers";
import { cancelAsksStatusArray } from "../constants/cancelAsks.constants";
import { red, orange, green, } from '@ant-design/colors';

interface CancelAsk {
  CancAskID: number;
  OrdeEmail?: string;
  OrdeName: string;
  OrdeLastName: string;
  OrdeID: number;
  CancAskTimestamp: string;
  CancAskHour: string;
  ContOrdeTourName: string;
  totalVisitors: number;
  OrdeTotal: number;
  CancAskStatus: number;
}

const CancelAsks = () => {
  const navigate = useNavigate();
  const [cancelAsks, setCancelAsks] = useState<CancelAsk[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(true);
  // const [query, setQuery] = useState<string>(''); // TODO: Implement search functionality or remove

  useEffect(() => {
    const cargarData = async () => {
      if (update) {
        try {
          const cO = await getCancelAsks();
          setCancelAsks(cO);
        } catch (error) {
          console.error("Error loading cancel asks:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  }, [update]);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Cancelaciones Reservas' }]} />

      <Row>
        <Col lg={24} xxl={18}>
          <Table rowKey={'CancAskID'} columns={[
            { title: "ID", dataIndex: 'CancAskID' },
            {
              title: "Comprador", render: (c: CancelAsk) => <>
                {c.OrdeEmail ? <>{c.OrdeEmail}<br /></> : null}
                {c.OrdeName} {c.OrdeLastName}
              </>
            },
            { title: "ID Reserva", dataIndex: 'OrdeID' },
            { title: "Hora Solicitud", render: (c: CancelAsk) => mySQLToFormat(c.CancAskTimestamp, formatFullDate) },
            {
              title: "Actividad", render: (c: CancelAsk) =>
                <>
                  {mySQLToFormat(c.CancAskHour, formatFullDate)}
                  <br />{c.ContOrdeTourName}
                </>
            },
            { title: "Viajeros", dataIndex: 'totalVisitors' },
            { title: "Precio", render: (c: CancelAsk) => c.OrdeTotal ? `${c.OrdeTotal}€` : '' },
            {
              title: "Estado", render: (c: CancelAsk) =>
                <span style={{ color: [orange[3], green[6], red[6]][c.CancAskStatus] }}>
                  {cancelAsksStatusArray[c.CancAskStatus]}
                </span>
            },
            {
              title: "Acciones", render: (cO: CancelAsk) =>
                <OTTableActions
                  onInfo={() => navigate(`/cancelAsks/${cO.CancAskID}/`)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={cancelAsks} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default CancelAsks;