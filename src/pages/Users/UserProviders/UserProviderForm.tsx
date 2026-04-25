import { SaveOutlined } from "@ant-design/icons";
import { Button, Card, Col, App, Row } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTProviderSelector from "../../../components/Selectors/OTProviderSelector";
import { createUserProvider, getUserProviderById, updateUserProvider } from "../../../providers/userProviders.providers";

const UserProviderForm = ({ editing = false }: { editing?: boolean }) => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { userProvId, userId } = useParams();

    const [provId, setProvId] = useState<number | undefined>(undefined);
    const [loading, setLoading] = useState(editing);

    useEffect(() => {
        const loadData = async () => {
            if (editing && userProvId) {
                const uR = await getUserProviderById(parseInt(userProvId));
                setProvId(uR.ProvID);
                setLoading(false);
            }
        }
        loadData();
    }, [userProvId, editing]);

    const handleSubmit = async (e: React.FormEvent) => {
        e?.preventDefault();

        try {
            if (editing && userProvId)
                await updateUserProvider(parseInt(userProvId), { ProvID: provId })
            else if (userId)
                await createUserProvider({ ProvID: provId, UserID: parseInt(userId) });

            message.success(`Proveedor ${editing ? 'actualizado' : 'creado'} con éxito`);
            navigate(`/users/${userId}/userProviders`);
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
                <Card title={editing ? 'Editar Proveedor' : 'Agregar Proveedor'}>
                    <form onSubmit={handleSubmit}>
                        <OTProviderSelector onChange={(value: number) => setProvId(value)} value={provId} style={{ width: '100%' }} />
                        <Button icon={<SaveOutlined />} type="primary"
                            htmlType="submit" style={{ float: 'right', marginTop: 10 }}
                        >Guardar Datos</Button>
                    </form>
                </Card>
            </Col>
        </Row>
        );
}

export default UserProviderForm;