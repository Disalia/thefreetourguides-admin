import { LinkOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { App, Breadcrumb, Button, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { green, yellow } from '@ant-design/colors';
import { useNavigate } from "react-router-dom";
import OTTableActions from "../components/OTTableActions";
import { getAffiliates } from "../providers/affiliates.providers";
import { webUrl } from "../constants/urls.constants";
import CopyToClipboard from "../components/CopyToClipboard";

interface Affiliate {
  AffiID: number;
  AffiName: string;
  AffiCode: string;
  AffiCommission: number;
  AffiFTCommission: number;
  AffiEnabled: boolean;
}

const Affiliates = () => {
  const { message: messageApi } = App.useApp();
  const navigate = useNavigate();
  const [affiliates, setAffiliates] = useState<Affiliate[]>([]);
  const [actualizar, setActualizar] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar) {
        try {
          const p = await getAffiliates();
          setAffiliates(p as Affiliate[]);
        } catch (error) {
          console.error("Error loading affiliates:", error);
        }
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar]);

  return (
    <>
      
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Afiliados' }]} />

      <Row>
        <Col lg={24} xl={20} xxl={18}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/affiliates/add')}>
            <PlusCircleOutlined />Agregar Afiliado
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={18} style={{ marginTop: 10 }}>
          <Table rowKey="AffiID" columns={[
            { title: "ID", dataIndex: 'AffiID' },
            { title: "Nombre", dataIndex: 'AffiName' },
            {
              title: 'Código | Link', render: (a: Affiliate) =>
                <CopyToClipboard text={`${webUrl}?r=${a.AffiCode}`}
                  onCopy={() => messageApi.success("Copiado al portapapeles.")}
                ><Button onClick={() => { }}><LinkOutlined />{a.AffiCode}</Button></CopyToClipboard>
            },
            { title: 'Comisión', render: (p: Affiliate) => <>{p.AffiCommission}% | {p.AffiFTCommission}€</> },
            {
              title: "Estado", render: (a: Affiliate) => a.AffiEnabled
                ? <span style={{ color: green[6], fontWeight: 'bold' }}>Habilitado</span>
                : <span style={{ color: yellow[6] }}>Inhabilitado</span>
            },
            {
              title: "Acciones", render: (p: Affiliate) =>
                <OTTableActions
                  onEdit={() => navigate(`/affiliates/${p.AffiID}/edit`)}
                  onInfo={() => navigate(`/affiliates/${p.AffiID}/info`)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={affiliates} />
        </Col>
      </Row>
    </>
  );
};

export default Affiliates;