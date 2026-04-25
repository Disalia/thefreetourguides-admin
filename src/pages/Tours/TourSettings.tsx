import { Breadcrumb, Col, Row } from "antd";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Role } from "../../constants/roles";
import { useUser } from "../../hooks/userHooks";
import { getTourById } from "../../providers/apis.providers";
import TourCategories from "./TourCategories";
import TourDates from "./TourDates";
import TourGallery from "./TourGallery";
import TourItinerary from "./TourItinerary";

interface Tour {
  TourName: string;
}

const TourSettings = () => {
  const { tourId } = useParams<{ tourId?: string }>();
  const [tour, setTour] = useState<Tour>({ TourName: 'Cargando...' });

  const { user } = useUser();
  const roleId = user?.roleId;

  useEffect(() => {
    const cargarData = async () => {
      if (tourId) {
        try {
          const t = await getTourById(Number(tourId));
          setTour({ ...t });
        } catch (error) {
          console.error("Error loading tour:", error);
        }
      }
    };
    cargarData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Tours' },
        { title: tour.TourName },
        { title: 'Configuración' }
      ]} />
      <Row>
        <Col md={24} lg={24} xl={12} style={{ paddingRight: 10 }} >
          <TourDates />
        </Col>
        {roleId == Role.ADMIN
          ? <>
            <Col md={24} lg={24} xl={12} style={{ paddingLeft: 10 }}>
              <TourCategories />
            </Col>
            <Col md={24} lg={24} xl={12} style={{ paddingRight: 10 }}>
              <TourItinerary />
            </Col>
            <Col md={24} lg={24} xl={12} style={{ paddingLeft: 10 }}>
              <TourGallery />
            </Col>
          </> : null
        }
      </Row>
    </>
  );
};

export default TourSettings;