import { SaveOutlined } from "@ant-design/icons";
import { Button, Card, Col, App, Row } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTRoleSelector from "../../../components/Selectors/OTRoleSelector";
import { createUserRole, getUserRoleById, updateUserRole } from "../../../providers/userRoles.providers";

const UserRoleForm = ({ editing = false }: { editing?: boolean }) => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { userRoleId, userId } = useParams();

    const [roleId, setRoleId] = useState<number | undefined>(undefined);
    const [loading, setLoading] = useState(editing);

    useEffect(() => {
        const loadData = async () => {
            if (editing && userRoleId) {
                const uR = await getUserRoleById(parseInt(userRoleId));
                setRoleId(uR.RoleID);
                setLoading(false);
            }
        }
        loadData();
    }, [userRoleId, editing]);

    const handleSubmit = async (e: React.FormEvent) => {
        e?.preventDefault();

        try {
            if (editing && userRoleId)
                await updateUserRole(parseInt(userRoleId), { RoleID: roleId })
            else if (userId)
                await createUserRole({ RoleID: roleId, UserID: parseInt(userId) });

            message.success(`Rol ${editing ? 'actualizado' : 'creado'} con éxito`);
            navigate(`/users/${userId}/userRoles`);
        } catch (err) {
            // Type guard to safely access error properties
            if (err && typeof err === 'object' && 'response' in err && 
                (err as { response?: { data?: { message?: string } } }).response?.data?.message) {
                message.error((err as { response: { data: { message: string } } }).response.data.message);
            } else {
                const errorMessage = err instanceof Error ? err.message : String(err);
                message.error(errorMessage);
            }
        }
    }

    return loading
        ? null
        : (<Row>
            <Col md={24} lg={12} xl={10} xxl={8}>
                <Card title={editing ? 'Editar Rol' : 'Agregar Rol'}>
                    <form onSubmit={handleSubmit}>
                        <OTRoleSelector onChange={(value: number) => setRoleId(value)} value={roleId} style={{ width: '100%' }} />
                        <Button icon={<SaveOutlined />} type="primary"
                            htmlType="submit" style={{ float: 'right', marginTop: 10 }}
                        >Guardar Datos</Button>
                    </form>
                </Card>
            </Col>
        </Row>
        );
}

export default UserRoleForm;