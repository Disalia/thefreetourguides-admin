import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import OTConfirmation from "../../components/OTConfirmation";
import { deleteAssistantContentOrder, getAssistantContetOrderByOrderId } from "../../providers/assistantsContentOrder.providers";
import type { AssistantContentOrder } from "../../types/api.types";

const AssistantsContentOrder = () => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { ordeId: orderId } = useParams<{ ordeId?: string }>();
    const [assistantsContentOrders, setAssistantsContentOrders] = useState<AssistantContentOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [update, setUpdate] = useState(true);
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [actionId, setActionId] = useState(-1);

    useEffect(() => {
        const cargarData = async () => {
            if (update && orderId) {
                const cO = await getAssistantContetOrderByOrderId(parseInt(orderId));
                setAssistantsContentOrders(cO);
                setLoading(false);
                setUpdate(false);
            }
        }
        cargarData();
    }, [update, orderId]);

    const handleDelete = async (): Promise<void> => {
        try {
            await deleteAssistantContentOrder(actionId);
            message.success("Asistente eliminado.");
            setShowDeleteConfirmation(false);
            setUpdate(true);
        } catch (err: unknown) {
            if (err instanceof Error) {
                message.error(err.message);
            } else {
                message.error("An unknown error occurred");
            }
        }
    }


    return (
        <>
            <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
                { title: 'Reserva' },
                { title: orderId },
                { title: 'Asistentes Nominativos' }
            ]} />

            <Row>
                <Col lg={24} xl={20} xxl={16}>
                    <Button type='primary' style={{ float: 'right', marginBottom: 10 }} onClick={() => navigate(`/orders/${orderId}/assistants/add`)}>
                        <PlusCircleOutlined />Agregar Asistente Nominativo
                    </Button>
                    <Table rowKey={'AssiContID'} columns={[
                        { title: "ID", dataIndex: 'AssiContID' },
                        { title: "Tour", render: (aC: AssistantContentOrder) => aC.tours?.TourName ?? '' },
                        { title: "Nombre Completo", render: (aC: AssistantContentOrder) => aC.AssiContFullname ?? '----' },
                        { title: "Identificación", render: (aC: AssistantContentOrder) => aC.AssiContIdentification ?? '----' },
                        { title: "Nacionalidad", render: (aC: AssistantContentOrder) => aC.AssiContCountry ?? '----' },
                        { title: "País / Pronvicia", render: (aC: AssistantContentOrder) => aC.AssiContCountryProvince ?? '----' },
                        { title: "Edad", render: (aC: AssistantContentOrder) => aC.AssiContAge ?? '----' },
                        {
                            title: "Acciones", render: (cO: AssistantContentOrder) =>
                                <OTTableActions
                                    onEdit={() => navigate(`/orders/${cO.OrdeID}/assistants/${cO.AssiContID}/edit`)}
                                    onDelete={() => { setActionId(cO.AssiContID); setShowDeleteConfirmation(true); }}
                                />
                        }
                    ]} locale={{ emptyText: 'No hay registros' }} dataSource={assistantsContentOrders} loading={loading} />
                </Col>
            </Row>
            <OTConfirmation visible={showDeleteConfirmation}
                onOk={handleDelete} onCancel={async () => setShowDeleteConfirmation(false)}
            >¿Estas seguro que quieres eliminar este contenido? Esta acción es irreversible</OTConfirmation>
        </>
    );
}

export default AssistantsContentOrder;