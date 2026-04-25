import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { deleteUserAffiliate, getUserAffiliatesByUserId } from "../../providers/userAffiliates.providers";
import OTConfirmation from "../../components/OTConfirmation";
import type { UserAffiliate } from "../../types/api.types";

const UserAffiliates = () => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { userId } = useParams();

    const [userAffiliates, setUserAffiliates] = useState<UserAffiliate[]>([]);

    const [actionId, setActionId] = useState(-1);
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

    const [update, setUpdate] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            if (update && userId) {
                const uR = await getUserAffiliatesByUserId(parseInt(userId));
                setUserAffiliates(uR);

                setUpdate(false);
            }
        }
        loadData();
    }, [update, userId]);

    const handleDelete = async () => {
        const id = 'delete' + actionId;
        message.loading({ content: "Eliminando acceso afiliado...", key: id });
        try {
            await deleteUserAffiliate(actionId);
            message.success({ content: "Acceso afiliado eliminado.", key: id });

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
            >¿Estas seguro que quieres eliminar la vinculación al afiliado? El usuario perdera el acceso. Puedo volver a agregarlo más adelante.</OTConfirmation>
            <Row>
                <Col xxl={20} md={24}>
                    <Link to={`/users/${userId}/userAffiliates/add`}>
                        <Button style={{ float: 'right', marginBottom: 10 }}
                            type="primary" icon={<PlusCircleOutlined />}
                        >Agregar Afiliado</Button>
                    </Link>
                </Col>
                <Col xxl={20} md={24}>
                    <Col xxl={20} md={24}>
                        <Table rowKey={'UserAffiID'} columns={[
                            { title: "ID", dataIndex: "UserAffiID" },
                            {
                                title: "Afiliados", render: (uP: UserAffiliate) =>
                                    <Link to={`/affiliates/${uP.AffiID}/edit`}>{uP.affiliates?.AffiName} | {uP.affiliates?.AffiCode}</Link>
                            },
                            {
                                title: "Acciones", render: (uS: UserAffiliate) => <OTTableActions
                                    onEdit={() => navigate(`/users/${userId}/userAffiliates/${uS.UserAffiID}/edit`)}
                                    onDelete={() => { setActionId(uS.UserAffiID); setShowDeleteConfirmation(true); }}
                                />
                            }
                        ]} locale={{ emptyText: 'No hay registros' }} dataSource={userAffiliates} />
                    </Col>
                </Col>
            </Row>
        </>
    );
}

export default UserAffiliates;