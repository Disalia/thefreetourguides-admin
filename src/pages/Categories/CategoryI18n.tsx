import { AppstoreAddOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { deleteCategoryTranslationById, getCategoryTranslationsByCategoryId } from "../../providers/apis.providers";
import type { CategoryTranslation } from "../../types/api.types";

const CategoryI18n = () => {
  const { cateId } = useParams<{ cateId?: string }>();
  const navigate = useNavigate();
  const [trans, setTrans] = useState<CategoryTranslation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [actualizar, setActualizar] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && cateId) {
        try {
          const t = await getCategoryTranslationsByCategoryId(parseInt(cateId, 10));
          setTrans(t);
        } catch (error) {
          console.error("Error loading category translations:", error);
        }
        setLoading(false);
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar, cateId]);

  const eliminarTraduccion = async (id: number) => {
    try {
      await deleteCategoryTranslationById(id);
      setActualizar(true);
    } catch (error) {
      console.error("Error deleting category translation:", error);
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Categorias' },
        { title: 'Traducciones' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate(`/categories/${cateId}/i18n/add`)}>
            <AppstoreAddOutlined />Agregar Traducción
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'CateTranID'} columns={[
            { title: "ID", dataIndex: 'CateTranID' },
            { title: "Idioma", dataIndex: 'LocaID' },
            { title: "Nombre", dataIndex: 'CateTranName' },
            {
              title: "Acciones", render: (c: CategoryTranslation) => 
                <OTTableActions
                  onDelete={() => eliminarTraduccion(c.CateTranID)}
                  onEdit={() => navigate(`/categories/${c.CateID}/i18n/${c.CateTranID}/edit`)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={trans} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default CategoryI18n;