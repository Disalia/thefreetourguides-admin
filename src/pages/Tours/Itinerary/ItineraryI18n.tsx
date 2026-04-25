import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../../components/OTTableActions";
import { getItineraryTourById, getItineraryTranslations, deleteItineraryTranslationById } from "../../../providers/apis.providers";
import type { ItineraryTranslation } from "../../../types/api.types";
interface ItineraryTour {
  ItinTourName: string;
}

const ItineraryI18n = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { tourId, itinTourId } = useParams<{ tourId?: string; itinTourId?: string }>();
  const [traducciones, setTraducciones] = useState<ItineraryTranslation[]>([]);
  const [itineraryTour, setItineraryTour] = useState<ItineraryTour>({ ItinTourName: 'Cargando...' });
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && itinTourId) {
        try {
          const it = await getItineraryTourById(Number(itinTourId));
          setItineraryTour(it);

          const itinTrans = await getItineraryTranslations(Number(itinTourId));
          setTraducciones(itinTrans);
        } catch (error) {
          console.error("Error loading itinerary translations:", error);
        }
        setLoading(false);
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar, itinTourId]);

  const eliminarTraduccion = async (id: number) => {
    try {
      const success = await deleteItineraryTranslationById(id);
      if (success) {
        message.success('La traducciones ha sido eliminada.');
        setActualizar(true);
      } else {
        message.error('Error eliminando la traducción.');
      }
    } catch (error) {
      console.error("Error deleting itinerary translation:", error);
      message.error("Failed to delete itinerary translation");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: '...' },
        { title: 'Itinerario' },
        { title: itineraryTour.ItinTourName },
        { title: 'Traducciones' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate(
            '/tours/' + tourId + '/itineraries/' + itinTourId + '/i18n/add')}
          >
            <PlusCircleOutlined />Agregar Traducción
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'ItinTranID'} columns={[
            { title: "ID", dataIndex: 'ItinTranID' },
            { title: "Idioma | I18n", render: (c: ItineraryTranslation) => (c.locales.LocaName + ' | ' + c.locales.LocaI18nCode) },
            { title: "Nombre", dataIndex: 'ItinTranName' },
            { title: "Descripción", dataIndex: 'ItinTranDesc' },
            {
              title: "Acciones", render: (c: ItineraryTranslation) => 
                <OTTableActions
                  onEdit={() => navigate(`/tours/${tourId}/itineraries/${itinTourId}/i18n/${c.ItinTranID}/edit`)}
                  onDelete={() => eliminarTraduccion(c.ItinTranID)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={traducciones} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default ItineraryI18n;