import { AppstoreAddOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCategories, } from "../providers/apis.providers";
import OTTableActions from "../components/OTTableActions";

interface Category {
  CateID: number;
  CateName: string;
}

const Categories = () => {
  const navigate = useNavigate();
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      try {
        const c = await getCategories();
        setCategorias(c);
      } catch (error) {
        console.error("Error loading categories:", error);
      }
      setLoading(false);
    };
    cargarData();
  }, []);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Categorias' }]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/categories/add')}>
            <AppstoreAddOutlined />Agregar Categoria
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'CateID'} columns={[
            { title: "ID", dataIndex: 'CateID' },
            { title: "Nombre", dataIndex: 'CateName' },
            {
              title: "Acciones", render: (c: Category) => 
                <OTTableActions
                  onTranslation={() => navigate(`/categories/${c.CateID}/i18n`)}
                  onEdit={() => navigate(`/categories/${c.CateID}/edit`)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={categorias} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default Categories;