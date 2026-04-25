import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTImage from "../../components/OTImage";
import OTTableActions from "../../components/OTTableActions";
import { deleteGalleryTourById, getGalleryTours } from "../../providers/apis.providers";
import type { GalleryTour } from "../../types/api.types";

const TourGallery = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { tourId } = useParams<{ tourId?: string }>();
  const [loading, setLoading] = useState<boolean>(false);
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [galeria, setGaleria] = useState<GalleryTour[]>([]);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && tourId) {
        setLoading(true);
        try {
          const i = await getGalleryTours(Number(tourId));
          setGaleria(i);
        } catch (error) {
          console.error("Error loading gallery tours:", error);
        } finally {
          setLoading(false);
          setActualizar(false);
        }
      }
    };
    cargarData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actualizar]);

  const eliminarGaleria = async (id: number) => {
    try {
      const success = await deleteGalleryTourById(id);
      if (success) setActualizar(true);
      else message.error('Error eliminando la imagen');
    } catch (error) {
      console.error("Error deleting gallery tour:", error);
      message.error("Failed to delete gallery image");
    }
  };

  return (
    <>
      <Row>
        <Col md={24} style={{ marginTop: 10 }}>
          <Table rowKey={'GallTourID'} size="middle" columns={[
            { title: "ID", dataIndex: 'GallTourID' },
            { title: "Orden", dataIndex: 'GallTourOrder' },
            { title: "Título", dataIndex: 'GallTourTitle' },
            { title: "Imagen", render: (g: GalleryTour) => <OTImage fileName={g.GallTourPhoto} /> },
            {
              title: "Acciones", render: (g: GalleryTour) => <OTTableActions
                onEdit={() => navigate('/tours/' + g.TourID + '/gallery/' + g.GallTourID + '/edit')}
                onDelete={() => eliminarGaleria(g.GallTourID)}
              />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={galeria} loading={loading} title={() => (
            <>
              <span style={{ fontSize: 16 }}>Galeria</span>
              <Button type='primary' style={{ float: 'right', marginTop: -2 }}
                onClick={() => navigate('/tours/' + tourId + '/gallery/add')}
              >
                <PlusCircleOutlined />Agregar Imagen
              </Button>
            </>
          )} />
        </Col>
      </Row>
    </>
  );
};

export default TourGallery;