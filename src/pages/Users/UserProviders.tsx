import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { deleteUserProvider, getUserProvidersByUserId } from "../../providers/userProviders.providers";
import OTConfirmation from "../../components/OTConfirmation";
import type { UserProvider } from "../../types/api.types";

const UserProviders = () => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { userId } = useParams();

    const [userProviders, setUserProviders] = useState<UserProvider[]>([]);

    const [actionId, setActionId] = useState(-1);
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

    const [update, setUpdate] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            if (update && userId) {
                const uR = await getUserProvidersByUserId(parseInt(userId));
                setUserProviders(uR);

                setUpdate(false);
            }
        }
        loadData();
    }, [update, userId]);

    const handleDelete = async () => {
        const id = 'delete' + actionId;
        message.loading({ content: "Eliminando acceso proveedor...", key: id });
        try {
            await deleteUserProvider(actionId);
            message.success({ content: "Acceso proveedor eliminado.", key: id });

            setShowDeleteConfirmation(false);
            setActionId(-1);

            setUpdate(true);
        } catch (err) {
            // Type guard to safely access error message
            const errorMessage = err instanceof Error ? err.message : String(err);
            message.error({ content: errorMessage, key: id });
        }
    }

    const handleCancel = async () => {
        setShowDeleteConfirmation(false);
    }

    return (
        <>
            <OTConfirmation visible={showDeleteConfirmation}
                onOk={handleDelete} onCancel={handleCancel}
            >¿Estas seguro que quieres eliminar la vinculación al proveedor? El usuario perdera el acceso. Puedo volver a agregarlo más adelante.</OTConfirmation>
            <Row>
                <Col xxl={20} md={24}>
                    <Link to={`/users/${userId}/userProviders/add`}>
                        <Button style={{ float: 'right', marginBottom: 10 }}
                            type="primary" icon={<PlusCircleOutlined />}
                        >Agregar Proveedor</Button>
                    </Link>
                </Col>
                <Col xxl={20} md={24}>
                    <Col xxl={20} md={24}>
                        <Table rowKey={'UserProvID'} columns={[
                            { title: "ID", dataIndex: "UserProvID" },
                            {
                                title: "Proveedor", render: (uP: UserProvider) =>
                                    <Link to={`/users/${userId}/userProviders`}>{uP.providers?.ProvName}</Link>
                            },
                            {
                                title: "Acciones", render: (uS: UserProvider) => <OTTableActions
                                    onEdit={() => navigate(`/users/${userId}/userProviders/${uS.UserProvID}/edit`)}
                                    onDelete={() => { setActionId(uS.UserProvID); setShowDeleteConfirmation(true); }}
                                />
                            }
                        ]} locale={{ emptyText: 'No hay registros' }} dataSource={userProviders} />
                    </Col>
                </Col>
            </Row>
        </>
    );
}

export default UserProviders;