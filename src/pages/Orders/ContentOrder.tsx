import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteContentOrderById, getContentOrdersByQuery } from "../../providers/contentOrders.providers";
import OTTableActions from "../../components/OTTableActions";
import { formatISOToDDMMYYYYHHMM } from "../../utils/dates.utils";
import OTConfirmation from "../../components/OTConfirmation";
import { green, orange, blue } from '@ant-design/colors';
import type { ContentOrder as ApiContentOrder } from "../../types/api.types";

const ContentOrder = () => {
  const {message} = App.useApp();
  const navigate = useNavigate();
  const { ordeId } = useParams<{ ordeId?: string }>();
  const [contentOrders, setContentOrders] = useState<ApiContentOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(true);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<boolean>(false);
  const [actionId, setActionId] = useState<number>(-1);

  useEffect(() => {
    const cargarData = async () => {
      if (update && ordeId) {
        try {
          const apiContentOrders: ApiContentOrder[] = await getContentOrdersByQuery({ ordeId });
          setContentOrders(apiContentOrders);
        } catch (error) {
          console.error("Error loading content orders:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  }, [update, ordeId]);

  const deleteContentOrder = async () => {
    try {
      await deleteContentOrderById(actionId.toString(), true);
      message.success("Contenido eliminado y precio recalculado.");
      setShowDeleteConfirmation(false);
      setUpdate(true);
    } catch (err: unknown) { // Type assertion for error
      if (err instanceof Error) {
        message.error(err.message);
      } else {
        message.error("An unknown error occurred");
      }
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Reserva' },
        { title: ordeId },
        { title: 'Contenido' }
      ]} />

      <Row>
        <Col lg={24} xl={24} xxl={22}>
          <Button type='primary' style={{ float: 'right', marginBottom: 10 }} onClick={() => navigate(`/orders/${ordeId}/content/add`)}>
            <PlusCircleOutlined />Agregar Contenido Reserva
          </Button>
          <Table rowKey={'ContOrdeID'} columns={[
            { title: "ID", dataIndex: 'ContOrdeID' },
            { title: "Hora", render: (c: ApiContentOrder) => formatISOToDDMMYYYYHHMM(c.ContOrdeTime) },
            { title: "Tour", dataIndex: 'TourName' },
            { title: "Idioma", dataIndex: 'LocaName' },
            { title: "Proveedor", dataIndex: 'ProvName' },
            { title: "Tipo", dataIndex: 'ContOrdePriceName' },
            { title: "Viajeros", dataIndex: 'ContOrdeUnits' },
            { title: "Precio/Ud", render: (c: ApiContentOrder) => `${c.ContOrdePriceUnit}€` },
            {
              title: "Facturación", render: (o: ApiContentOrder) => <>
                <span style={{ color: o.ContOrdeInvoiced ? green[5] : orange[5] }}>
                  {o.ContOrdeInvoiced ? 'Facturada' : 'No Facturada'}
                  {o.ContOrdeInvoiced ? <span style={{ color: blue[7] }}> | {o.ContOrdeInvoiceNumber}</span> : null}
                </span>
                <br />
              </>
            },
            {
              title: "Acciones", render: (cO: ApiContentOrder) =>
                <OTTableActions
                  onEdit={() => navigate(`/orders/${cO.OrdeID}/content/${cO.ContOrdeID}/edit`)}
                  onDelete={() => { setActionId(cO.ContOrdeID); setShowDeleteConfirmation(true); }}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={contentOrders} loading={loading} />
        </Col>
      </Row>
      <OTConfirmation visible={showDeleteConfirmation}
        onOk={deleteContentOrder} onCancel={async () => setShowDeleteConfirmation(false)}
      >¿Estas seguro que quieres eliminar este contenido? Esta acción es irreversible</OTConfirmation>
    </>
  );
};

export default ContentOrder;