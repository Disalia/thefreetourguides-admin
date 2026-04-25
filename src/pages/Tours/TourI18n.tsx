import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { getTourTranslations, getTourById, deleteTourTranslationById } from "../../providers/apis.providers";
import type { TourTranslation } from "../../types/api.types";

const TourI18n = () => {
  const {message} = App.useApp();
  const navigate = useNavigate();
  const { tourId } = useParams<{ tourId?: string }>();
  const [traducciones, setTraducciones] = useState<TourTranslation[]>([]);
  const [nombreTour, setNombreTour] = useState<string>('Cargando...');
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && tourId) {
        try {
          const tourTranslations = await getTourTranslations(Number(tourId));
          setTraducciones(tourTranslations);
          const { TourName: tourName } = await getTourById(Number(tourId));
          setNombreTour(tourName);
        } catch (error) {
          console.error("Error loading tour translations:", error);
        }
        setLoading(false);
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar, tourId]);

  const eliminarCiudad = async (id: number) => {
    try {
      const success = await deleteTourTranslationById(id);
      if (success) {
        message.success('La traducciones ha sido eliminada.');
        setActualizar(true);
      } else {
        message.error('Error eliminando la traducción.');
      }
    } catch (error) {
      console.error("Error deleting tour translation:", error);
      message.error("Failed to delete tour translation");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Tours' },
        { title: nombreTour },
        { title: 'Traducciones' }
      ]} />

      <Row>
        <Col lg={24} xl={22} xxl={18}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/tours/' + tourId + '/i18n/add')}>
            <PlusCircleOutlined />Agregar Traducción
          </Button>
        </Col>
        <Col lg={24} xl={22} xxl={18} style={{ marginTop: 10 }}>
          <Table rowKey={'TourTranID'} columns={[
            { title: "ID", dataIndex: 'TourTranID' },
            { title: "Idioma | I18n", render: (c: TourTranslation) => (c.locales.LocaName + ' | ' + c.locales.LocaI18nCode) },
            { title: "Página Inicio", render: ({ TourTranMainPage: mp }: TourTranslation) => (mp ? "Sí" : "No") },
            { title: "Nombre", dataIndex: 'TourTranName' },
            { title: "Pequeña Desc.", dataIndex: 'TourTranSmallDesc' },
            {
              title: "Acciones", render: (c: TourTranslation) => 
                <OTTableActions
                  onEdit={() => navigate(`/tours/${tourId}/i18n/${c.TourTranID}/edit`)}
                  onDelete={() => eliminarCiudad(c.TourTranID)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={traducciones} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default TourI18n;