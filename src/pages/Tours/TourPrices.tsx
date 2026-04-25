import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { deletePriceTourById, getPriceTours } from "../../providers/priceTours.providers";
import { getHourTourById } from "../../providers/hourTours.providers";
import { getLocaleById, getProviderById } from "../../providers/apis.providers";
import type { PriceTour } from "../../types/api.types";

interface ExtraInfo {
  HourTour?: string;
  ProvName?: string;
  LocaName?: string;
  // Remove index signature to avoid 'any' type
}

const TourPrices = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { hourTourId, dateTourId, tourId } = useParams<{ hourTourId?: string; dateTourId?: string; tourId?: string }>();
  const [loading] = useState<boolean>(false);
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [precios, setPrecios] = useState<PriceTour[]>([]);
  const [extraInfo, setExtraInfo] = useState<ExtraInfo>({});

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && hourTourId) {
        try {
          const p = await getPriceTours(hourTourId);
          const h = await getHourTourById(hourTourId);
          const pr = await getProviderById(h.ProvID);
          const l = await getLocaleById(h.LocaID);
          setExtraInfo({ ...h, HourTour: h.HourTour as string, ...pr, ...l });

          setPrecios(p);
        } catch (error) {
          console.error("Error loading price tours:", error);
        }
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar, hourTourId]);

  const eliminarPrecio = async (id: number) => {
    try {
      const success = await deletePriceTourById(id.toString());
      if (success) setActualizar(true);
      else message.error('Error eliminando el precio.');
    } catch (error) {
      console.error("Error deleting price tour:", error);
      message.error("Failed to delete price");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: '...' },
        { title: 'Horas' },
        ...(extraInfo.HourTour != undefined ? [{ title: `${extraInfo.HourTour.substring(11, 16)} | ${extraInfo.ProvName} | ${extraInfo.LocaName}` }] : []),
        { title: 'Precios' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate(`/tours/${tourId}/dates/${dateTourId}/hours/${hourTourId}/prices/add`)}>
            <PlusCircleOutlined />Agregar Precio
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'PricTourID'} columns={[
            { title: "ID", dataIndex: 'PricTourID' },
            { title: "Nombre Precio", dataIndex: 'PricTourName' },
            { title: "Referencia", render: ({ PricTourReference: r }) => (r ? 'Sí' : 'No') },
            { title: "Precio", dataIndex: 'PricTour' },
            {
              title: "Acciones", render: (p: PriceTour) => <OTTableActions
                onEdit={() => navigate(`/tours/${tourId}/dates/${dateTourId}/hours/${hourTourId}/prices/${p.PricTourID}/edit`)}
                onDelete={() => eliminarPrecio(p.PricTourID)}
              />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={precios} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default TourPrices;