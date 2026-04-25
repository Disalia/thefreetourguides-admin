import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { deleteCategoryTourById, getCategoryTours, } from "../../providers/apis.providers";
import type { CategoryTour as ApiCategoryTour } from "../../types/api.types";

interface CategoryTour extends ApiCategoryTour {
  CateName: string;
}

const TourCategories = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { tourId } = useParams<{ tourId?: string }>();
  const [loading, setLoading] = useState<boolean>(false);
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [categories, setCategories] = useState<CategoryTour[]>([]);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && tourId) {
        setLoading(true);
        try {
          const ct = await getCategoryTours(Number(tourId));
          // Map the API response to our extended CategoryTour interface
          const extendedCategories = ct.map(category => ({
            ...category,
            CateName: category.categories?.CateName || ''
          }));
          setCategories(extendedCategories);
        } catch (error) {
          console.error("Error loading category tours:", error);
        } finally {
          setLoading(false);
          setActualizar(false);
        }
      }
    };
    cargarData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actualizar]);

  const eliminarCategoria = async (id: number) => {
    try {
      const success = await deleteCategoryTourById(id);
      if (success) setActualizar(true);
      else message.error('Error eliminando la categoria.');
    } catch (error) {
      console.error("Error deleting category tour:", error);
      message.error("Failed to delete category");
    }
  };

  return (
    <>
      <Row>
        <Col md={24} style={{ marginTop: 10 }}>
          <Table rowKey={'CateTourID'} size="middle" columns={[
            { title: "ID", dataIndex: 'CateTourID' },
            { title: "Categoria", dataIndex: 'CateName' },
            {
              title: "Acciones", render: (c: CategoryTour) => <OTTableActions
                onEdit={() => navigate(`/tours/${tourId}/categories/${c.CateTourID}/edit`)}
                onDelete={() => eliminarCategoria(c.CateTourID)}
              />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={categories} loading={loading} title={() => (
            <>
              <span style={{ fontSize: 16 }}>Categorias</span>
              <Button type='primary' style={{ float: 'right', marginTop: -2 }}
                onClick={() => navigate(`/tours/${tourId}/categories/add`)}
              >
                <PlusCircleOutlined />Agregar Categoria
              </Button>
            </>
          )} />
        </Col>
      </Row>
    </>
  );
};

export default TourCategories;