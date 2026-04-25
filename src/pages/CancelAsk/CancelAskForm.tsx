import { Breadcrumb, Button, Col, Row, Table, Card } from "antd";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { formatFullDate } from "../../constants/dates";
import { mySQLToFormat } from "../../utils/dates.utils";
import { getCancelAskById, acceptCancelAsk, notAcceptCancelAsk } from "../../providers/cancelAsks.providers";
import { cancelAsksStatus, cancelAsksStatusArray } from "../../constants/cancelAsks.constants";
import { red, orange, green } from '@ant-design/colors';
import type { CancelAsk } from "../../types/api.types";

const CancelAskForm = () => {
  const [cancelAsks, setCancelAsks] = useState<CancelAsk[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(true);
  const { cancAskId } = useParams<{ cancAskId?: string }>();

  useEffect(() => {
    const cargarData = async () => {
      if (update && cancAskId) {
        try {
          const cA = await getCancelAskById(cancAskId);
          setCancelAsks(cA);
        } catch (error) {
          console.error("Error loading cancel ask:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  }, [update, cancAskId]);

  if (!cancelAsks[0]) return null;

  return !loading && (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Cancelación Reserva' }]} />

      <Row>
        <Col span={24} md={24} lg={8} style={{ marginRight: 10 }}>
          <Card title={'Información Cancelación'} styles={{ body: { paddingTop: 14 } }}>
            <>
              <InfoSpan title='ID Reserva'>{cancelAsks[0].OrdeID?.toString()}</InfoSpan>
              <InfoSpan title='Hora Solicitud'>{mySQLToFormat(cancelAsks[0].CancAskTimestamp, formatFullDate)}</InfoSpan>
              <InfoSpan title='Motivo'>{cancelAsks[0].CancAskText}</InfoSpan>
              <InfoSpan title='Actividad'>
                {cancelAsks[0].ContOrdeTourName}<br />
                {mySQLToFormat(cancelAsks[0].CancAskHour, formatFullDate)}
              </InfoSpan>
              <InfoSpan title='Correo  Electrónico'>{cancelAsks[0].OrdeEmail}</InfoSpan>
              <InfoSpan title='Nombre Apellido/s'>{cancelAsks[0].OrdeName} {cancelAsks[0].OrdeLastName}</InfoSpan>
              <InfoSpan title='Telefóno'>{cancelAsks[0].OrdePhone}</InfoSpan>
              <InfoSpan title='Subtotal'>{cancelAsks[0].OrdeSubtotal?.toString()}€</InfoSpan>
              <InfoSpan title='Descuento'>{cancelAsks[0].OrdeDiscount?.toString()}€</InfoSpan>
              <InfoSpan title='Total'>{cancelAsks[0].OrdeTotal?.toString()}€</InfoSpan>
              <InfoSpan title='Estado'>
                <span style={{ color: [orange[3], green[6], red[6]][cancelAsks[0].CancAskStatus] }}>
                  {cancelAsksStatusArray[cancelAsks[0].CancAskStatus]}
                </span>
              </InfoSpan>
              {cancelAsks[0].OrdeID ? (
                <InfoSpan title='Información De Pago'>
                  <Link to={`/orders/${cancelAsks[0].OrdeID}/payment`}>
                    Ver Información
                  </Link>
                </InfoSpan>
            ) : null}
              {cancelAsks[0].CancAskStatus == cancelAsksStatus.PENDING
                ? <Row>
                  <Col span={24} md={24} lg={12} style={{ marginTop: 10, paddingRight: 5 }}>
                    <Button type="primary" danger style={{ width: '100%' }}
                      onClick={async () => {
                        if (cancelAsks[0].CancAskID) {
                          await notAcceptCancelAsk(cancelAsks[0].CancAskID.toString());
                          setUpdate(true);
                        }
                      }}
                    >No Aceptar</Button>
                  </Col>
                  <Button type="primary" style={{ width: '100%' }}
                    onClick={async () => {
                      if (cancelAsks[0].CancAskID) {
                        await acceptCancelAsk(cancelAsks[0].CancAskID.toString());
                        setUpdate(true);
                      }
                    }}
                  >Aceptar</Button>
                </Row>
                : null
              }
            </>
          </Card>
        </Col>
        <Col span={24} md={24} lg={8}>
          <Table rowKey={'ContOrdePriceName'} columns={[
            { title: "Tipo de Viajeros", dataIndex: 'ContOrdePriceName' },
            { title: "Viajeros", dataIndex: 'ContOrdeUnits', render: (text: number) => text?.toString() },
            { title: "Precio Unidad", render: (c: CancelAsk) => c.ContOrdePriceUnit ? `${c.ContOrdePriceUnit?.toString()}€` : '' },
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={cancelAsks} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

interface InfoSpanProps {
  title: string;
  children: React.ReactNode;
}

const InfoSpan = ({ title, children }: InfoSpanProps) => {
  return (
    <div style={{ fontSize: 14.5 }}>
      <span>{title}: </span><b>{children}</b>
    </div>
  );
};

export default CancelAskForm;