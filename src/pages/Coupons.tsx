import { InfoCircleOutlined, LinkOutlined, PlusCircleOutlined } from "@ant-design/icons";
import { App, Breadcrumb, Button, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { green, yellow } from '@ant-design/colors';
import { useNavigate } from "react-router-dom";
import OTTableActions from "../components/OTTableActions";
import { getCoupons } from "../providers/coupons.providers";
import { webUrl } from "../constants/urls.constants";
import CopyToClipboard from "../components/CopyToClipboard";
import { formatUTCDateToSpanish } from "../utils/dates.utils";

export interface Coupon {
  CoupID: number;
  CoupName: string;
  CoupCode: string;
  CoupDiscount: number;
  CoupExpires: string;
  CoupOneUse: boolean;
  total?: number;
  CoupIsAffiliate: boolean;
  AffiID?: number;
  affiliates?: {
    AffiName?: string;
  }
}

const Coupons = () => {
  const { message: messageApi } = App.useApp();
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [actualizar, setActualizar] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar) {
        try {
          const c = await getCoupons();
          setCoupons(c);
        } catch (error) {
          console.error("Error loading coupons:", error);
        }
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar]);

  return (
    <>

      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Cupones' }]} />

      <Row>
        <Col lg={24} xl={22} xxl={18}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/coupons/add')}>
            <PlusCircleOutlined />Agregar Cupon
          </Button>
        </Col>
        <Col lg={24} xl={22} xxl={18} style={{ marginTop: 10 }}>
          <Table rowKey="CoupID" columns={[
            { title: "ID", dataIndex: 'CoupID' },
            { title: "Nombre Interno", dataIndex: 'CoupName' },
            {
              title: 'Código | Link', render: (c: Coupon) =>
                <CopyToClipboard text={`${webUrl}?c=${c.CoupCode}`}
                  onCopy={() => messageApi.success("Copiado al portapapeles.")}
                ><Button onClick={() => { }}><LinkOutlined />{c.CoupCode}</Button></CopyToClipboard>
            },
            { title: 'Descuento', render: (p: Coupon) => <>{p.CoupDiscount}%</> },
            { title: 'Expira', render: (c: Coupon) => <>{formatUTCDateToSpanish(c.CoupExpires)}</> },
            {
              title: "Tipo", render: (c: Coupon) => c.CoupOneUse && (c.total || 0) > 0
                ? <span style={{ color: yellow[6] }}>Usado</span>
                : <span style={{ color: green[6], fontWeight: 'bold' }}>{c.CoupOneUse ? 'Sin Usar' : 'Ilimitado'}</span>
            },
            { title: "Usado", dataIndex: 'total', render: (text: number | undefined) => text?.toString() || '0' },
            {
              title: 'Afiliado', render: (c: Coupon) => c.CoupIsAffiliate && c.AffiID && c.affiliates?.AffiName ? <Button
                onClick={() => navigate(`/affiliates/${c.AffiID}/edit`)}
              ><InfoCircleOutlined />(ID:{c.AffiID}) {c.affiliates?.AffiName}</Button> : 'Sin Afiliado'
            },
            {
              title: "Acciones", render: (c: Coupon) =>
                <OTTableActions onEdit={() => navigate(`/coupons/${c.CoupID}/edit`)} />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={coupons} />
        </Col>
      </Row>
    </>
  );
};

export default Coupons;