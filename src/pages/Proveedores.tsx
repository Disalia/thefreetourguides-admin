import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProviders } from "../providers/apis.providers";
import OTTableActions from "../components/OTTableActions";
import type { Provider } from "../types/api.types";

const Proveedores = () => {
  const navigate = useNavigate();
  const [proveedores, setProveedores] = useState<Provider[]>([]);
  const [actualizar, setActualizar] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar) {
        try {
          const p = await getProviders();
          // Map the API response to our extended Provider interface
          const extendedProviders = p.map(provider => ({
            ...provider,
          }));
          setProveedores(extendedProviders);
        } catch (error) {
          console.error("Error loading providers:", error);
        }
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar]);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Proveedores' }]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/providers/add')}>
            <PlusCircleOutlined />Agregar Proveedor
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'ProvID'} columns={[
            { title: "ID", dataIndex: 'ProvID' },
            { title: "Nombre", dataIndex: 'ProvName' },
            { title: 'Correo Electrónico', dataIndex: 'ProvEmail' },
            { title: 'Teléfono', dataIndex: 'ProvPhone' },
            { title: 'Comisión', render: (p: Provider) => <>{p.ProvCommission}% | {p.ProvFTCommission}€</> },
            {
              title: "Estado", render: (used: Provider) => used.ProvIsEnabled
                ? <span style={{ color: '#52c41a', fontWeight: 'bold' }}>Habilitado</span>
                : <span style={{ color: '#faad14' }}>Inhabilitado</span>
            },
            {
              title: "Acciones", render: (p: Provider) =>
                <OTTableActions
                  onTours={() => navigate(`/providers/${p.ProvID}/providerTours`)}
                  onEdit={() => navigate(`/providers/${p.ProvID}/edit`)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={proveedores} />
        </Col>
      </Row>
    </>
  );
};

export default Proveedores;