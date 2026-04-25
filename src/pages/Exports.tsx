import { Breadcrumb, Col, Row } from "antd";
import { useUser } from "../hooks/userHooks";
import OrdersExportAdmin from "./Exports/OrdersExportAdmin";
import { Role } from "../constants/roles";
import OrdersExportProvider from "./Exports/OrdersExportProvider";

const Exports = () => {
  const { user } = useUser();
  const roleId = user?.roleId || 0;

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Exportador' }]} />
      <Row>
        <Col md={24} lg={12} xxl={8}>
          {roleId == Role.ADMIN
            ? <OrdersExportAdmin />
            : <OrdersExportProvider />
          }
        </Col>
      </Row>
    </>
  );
};

export default Exports;