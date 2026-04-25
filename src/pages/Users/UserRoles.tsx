import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { useUser } from "../../hooks/userHooks";
import { deleteUserRole, getUserRolesByUserId } from "../../providers/userRoles.providers";
import { green, } from '@ant-design/colors';
import { Role } from "../../constants/roles";
import OTConfirmation from "../../components/OTConfirmation";
import type { UserRole } from "../../types/api.types";

const UserRoles = () => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { userId } = useParams();
    const { user: currentUser } = useUser();
    
    const [userRoles, setUserRoles] = useState<UserRole[]>([]);
    const [actionId, setActionId] = useState(-1);
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [update, setUpdate] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            if (update && userId) {
                const uR = await getUserRolesByUserId(parseInt(userId));
                setUserRoles(uR);

                setUpdate(false);
            }
        }
        loadData();
    }, [update, userId]);

    // Verificar si userId está proporcionado
    if (!userId) {
        return <div>Error: No se proporcionó el ID de usuario</div>;
    }

    const handleDelete = async () => {
        const id = 'delete' + actionId;
        message.loading({ content: "Eliminando rol...", key: id });
        try {
            await deleteUserRole(actionId);
            message.success({ content: "Rol eliminado.", key: id });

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
            >¿Estas seguro que quieres eliminar el rol? El usuario perdera el acceso. Puedo volver a agregarlo más adelante.</OTConfirmation>
            <Row>
                <Col xxl={20} md={24}>
                    {userId && (
                        <Link to={`/users/${userId}/userRoles/add`}>
                            <Button style={{ float: 'right', marginBottom: 10 }}
                                type="primary" icon={<PlusCircleOutlined />}
                            >Agregar Rol</Button>
                        </Link>
                    )}
                </Col>
                <Col xxl={20} md={24}>
                    <Col xxl={20} md={24}>
                        <Table rowKey={'UserRoleID'} columns={[
                            { title: "ID", dataIndex: "UserRoleID" },
                            {
                                title: "Rol", render: (uR: UserRole) =>
                                    <>{uR.roles?.RoleName} {currentUser && uR.RoleID == currentUser.roleId && userId && currentUser.userId == parseInt(userId) && <span style={{ color: green[5] }}>[Actual]</span>}</>
                            },
                            {
                                title: "Vinculación", render: (uR: UserRole) =>
                                    uR.RoleID == Role.PROVIDER && userId
                                        ? <Link to={`/users/${userId}/userProviders`}>Proveedores</Link>
                                        : uR.RoleID == Role.AFFILIATE && userId
                                            ? <Link to={`/users/${userId}/userAffiliates`}>Afiliados</Link>
                                            : 'Ninguna'
                            },
                            {
                                title: "Acciones", render: (uS: UserRole) => userId && <OTTableActions
                                    onEdit={() => navigate(`/users/${userId}/userRoles/${uS.UserRoleID}/edit`)}
                                    onDelete={() => { setActionId(uS.UserRoleID); setShowDeleteConfirmation(true); }}
                                />
                            }
                        ]} locale={{ emptyText: 'No hay registros' }} dataSource={userRoles} />
                    </Col>
                </Col>
            </Row>
        </>
    );
}

export default UserRoles;