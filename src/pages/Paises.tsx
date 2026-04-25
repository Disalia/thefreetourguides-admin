import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCountries } from "../providers/apis.providers";
import OTTableActions from "../components/OTTableActions";

interface Country {
  CounID: number;
  CounName: string;
}

const Paises = () => {
  const navigate = useNavigate();
  const [paises, setPaises] = useState<Country[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      try {
        const countries = await getCountries();
        setPaises(countries);
      } catch (error) {
        console.error("Error loading countries:", error);
      }
      setLoading(false);
    };
    cargarData();
  }, []);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Paises' }]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/countries/add')}>
            <PlusCircleOutlined />Agregar Pais
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'CounID'} columns={[
            { title: "ID", dataIndex: 'CounID' },
            { title: "Nombre", dataIndex: 'CounName' },
            {
              title: "Acciones", render: (c: Country) => 
                <OTTableActions onTranslation={() => navigate('/countries/' + c.CounID + '/i18n')}
                  onEdit={() => navigate('/countries/' + c.CounID + '/edit')}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={paises} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default Paises;