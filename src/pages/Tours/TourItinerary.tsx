import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { getItineraryTours } from "../../providers/apis.providers";

interface ItineraryTour {
  ItinTourID: number;
  TourID: number;
  ItinTourName: string;
  ItinTourHour: string;
}

const TourItinerary = () => {
  const navigate = useNavigate();
  const { tourId } = useParams<{ tourId?: string }>();
  const [loading] = useState<boolean>(false);
  const [itinerarios, setItinerarios] = useState<ItineraryTour[]>([]);

  useEffect(() => {
    const cargarData = async () => {
      if (tourId) {
        try {
          const i = await getItineraryTours(Number(tourId));
          setItinerarios(i);
        } catch (error) {
          console.error("Error loading itinerary tours:", error);
        }
      }
    };
    cargarData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Row>
        <Col md={24} style={{ marginTop: 10 }}>
          <Table rowKey={'ItinTourID'} size="middle" columns={[
            { title: "ID", dataIndex: 'ItinTourID' },
            { title: "Orden", dataIndex: 'ItinTourOrder' },
            { title: "Nombre", dataIndex: 'ItinTourName' },
            { title: "Hora", render: (i: ItineraryTour) =>  i.ItinTourHour.substring(11, 19)},
            {
              title: "Acciones", render: (i: ItineraryTour) => <OTTableActions
                onTranslation={() => navigate('/tours/' + i.TourID + '/itineraries/' + i.ItinTourID + '/i18n')}
                onEdit={() => navigate('/tours/' + i.TourID + '/itineraries/' + i.ItinTourID + '/edit')}
              />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={itinerarios} loading={loading} title={() => (
            <>
              <span style={{ fontSize: 16 }}>Itinerario</span>
              <Button type='primary' style={{ float: 'right', marginTop: -2 }}
                onClick={() => navigate('/tours/' + tourId + '/itineraries/add')}
              >
                <PlusCircleOutlined />Agregar Paso
              </Button>
            </>
          )} />
        </Col>
      </Row>
    </>
  );
};

export default TourItinerary;