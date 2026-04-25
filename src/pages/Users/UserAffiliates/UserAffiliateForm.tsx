import { SaveOutlined } from "@ant-design/icons";
import { Button, Card, Col, App, Row } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTAffiliateSelector from "../../../components/Selectors/OTAffiliateSelector";
import { createUserAffiliate, getUserAffiliateById, updateUserAffiliate } from "../../../providers/userAffiliates.providers";

const UserAffiliateForm = ({ editing = false }: { editing?: boolean }) => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { userAffiId, userId } = useParams();

    const [affiId, setAffiId] = useState<number | undefined>(undefined);
    const [loading, setLoading] = useState(editing);

    useEffect(() => {
        const loadData = async () => {
            if (editing && userAffiId) {
                const uR = await getUserAffiliateById(parseInt(userAffiId));
                setAffiId(uR.AffiID);
                setLoading(false);
            }
        }
        loadData();
    }, [userAffiId, editing]);

    const handleSubmit = async (e: React.FormEvent) => {
        e?.preventDefault();

        try {
            if (editing && userAffiId)
                await updateUserAffiliate(parseInt(userAffiId), { AffiID: affiId })
            else if (userId)
                await createUserAffiliate({ AffiID: affiId, UserID: parseInt(userId) });

            message.success(`Afiliado ${editing ? 'actualizado' : 'creado'} con éxito`);
            navigate(`/users/${userId}/userAffiliates`);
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
                <Card title={editing ? 'Editar Afiliado' : 'Agregar Afiliado'}>
                    <form onSubmit={handleSubmit}>
                        <OTAffiliateSelector onChange={(value: number) => setAffiId(value)} value={affiId} style={{ width: '100%' }} />
                        <Button icon={<SaveOutlined />} type="primary"
                            htmlType="submit" style={{ float: 'right', marginTop: 10 }}
                        >Guardar Datos</Button>
                    </form>
                </Card>
            </Col>
        </Row>
        );
}

export default UserAffiliateForm;