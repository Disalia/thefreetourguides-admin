import { EditOutlined, PlusCircleOutlined, StopOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { formatOnlyDate } from "../../constants/dates";
import { deleteHourTourById, getHourTours, updateHourTourById, type GetHourTours } from "../../providers/hourTours.providers";
import { mySQLToFormat } from "../../utils/dates.utils";
import { useUser } from "../../hooks/userHooks";
import { Role } from "../../constants/roles";
import { getTourById } from "../../providers/apis.providers";
import OTConfirmation from "../../components/OTConfirmation";
import type { HourTour } from "../../types/api.types";

interface Tour {
  TourName: string;
}

const TourHours = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {message} = App.useApp();

  const { user } = useUser();
  const roleId = user?.roleId || 0;

  const { dateTourId, tourId } = useParams<{ dateTourId?: string; tourId?: string }>();
  const [loading, setLoading] = useState<boolean>(false);
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [horas, setHoras] = useState<GetHourTours[]>([]);

  const [actionId, setActionId] = useState<number>(-1);
  const [actionData, setActionData] = useState<GetHourTours>({} as GetHourTours);
  const [showAskClose, setShowAskClose] = useState<boolean>(false);

  const [tour, setTour] = useState<Tour>({ TourName: 'Cargando...' });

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
  }, [tourId]);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && dateTourId) {
        try {
          const i = await getHourTours(dateTourId);
          setHoras(i);
        } catch (error) {
          console.error("Error loading hour tours:", error);
        }
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar, dateTourId]);

  const eliminarHora = async (id: number) => {
    try {
      const success = await deleteHourTourById(id.toString());
      if (success) setActualizar(true);
      else message.error('Error eliminando la hora.');
    } catch (error) {
      console.error("Error deleting hour tour:", error);
      message.error("Failed to delete hour");
    }
  };

  const handleCloseAvaiable = async () => {
    setLoading(true);

    const id = 'close-' + actionId;
    message.loading({ content: 'Cerrando Disponibilidad...', key: id });

    try {
      await updateHourTourById(actionId.toString(), { HourTourAvailable: actionData.HourTourAvailable - Number(actionData.available) });

      message.success({ content: 'Disponibilidad Cerrada', key: id });

      setActionData({} as GetHourTours);
      setActionId(-1);

      setActualizar(true);
    } catch (error) {
      console.error("Error closing availability:", error);
      message.error({ content: 'Error cerrando disponibilidad', key: id });
    } finally {
      setLoading(false);
    }
  };

  // Define columns conditionally based on role
  const columns = [
    { title: "ID", dataIndex: 'HourTourID' },
    { title: "Hora", render: (t: GetHourTours) => t.HourTour.substring(11, 16) },
    { title: "Idioma", render: (l: GetHourTours) => (`${l.LocaName} | ${l.LocaI18nCode}`) },
    { title: "Lista Pasada", render: (l: GetHourTours) => l.HourTourRollCalled ? "Pasada" : "No Pasada" },
    { title: "Plazas", dataIndex: 'HourTourAvailable' },
    { title: "Disponibles", dataIndex: 'available' },
    {},
    roleId == Role.PROVIDER ? {
      title: "Disponibilidad", render: (p: GetHourTours) =>
        <Button icon={<EditOutlined />}
          onClick={() => navigate(`/placesAvailables/${p.HourTourID}/edit?r=${location.pathname}`)}>
          Disponibilidad
        </Button>
    } : {},
    roleId == Role.PROVIDER ? {
      title: "Cerrar", render: (t: GetHourTours) => <Button type="primary"
        icon={<StopOutlined />} onClick={() => { setActionId(t.HourTourID); setActionData(t); setShowAskClose(true) }}
      >Cerrar Plazas</Button>
    } : {},
    roleId == Role.ADMIN ? { title: "Proveedor", render: (p: HourTour) => (`${p.ProvName} (ID: ${p.ProvID})`) } : {},
    roleId == Role.ADMIN ? {
      title: "Acciones", render: (h: GetHourTours) => <OTTableActions
        onPrice={() => navigate(`/tours/${tourId}/dates/${dateTourId}/hours/${h.HourTourID}/prices/`)}
        onEdit={() => navigate(`/tours/${tourId}/dates/${dateTourId}/hours/${h.HourTourID}/edit`)}
        onDelete={() => eliminarHora(h.HourTourID)}
      />
    } : {}
  ].filter(col => Object.keys(col).length > 0); // Remove empty column objects

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Tours' },
        { title: tour.TourName },
        { title: 'Horas' }
      ]} />
      <OTConfirmation
        visible={showAskClose}
        title="Cerrar Disponibilidad"
        onOk={handleCloseAvaiable}
        onCancel={async () => setShowAskClose(false)}
      >
        ¿Está seguro que desea cerrar la disponibilidad para {typeof actionData.DateTour === 'string' ? mySQLToFormat(actionData.DateTour, formatOnlyDate) : ''} {actionData.HourTour?.substring(11, 16)}? Puede agregar plazas disponibles más tarde si lo desea.
      </OTConfirmation>
      <Row>
        <Col lg={24} xl={roleId == Role.ADMIN ? 20 : 24} xxl={roleId == Role.ADMIN ? 16 : 24}>
          {roleId == Role.ADMIN && dateTourId ? (
            <Button type='primary' style={{ float: 'right' }} onClick={() => navigate(`/tours/${tourId}/dates/${dateTourId}/hours/add`)}>
              <PlusCircleOutlined />Agregar Hora
            </Button>
          ) : null}
        </Col>
        <Col lg={24} xl={roleId == Role.ADMIN ? 20 : 24} xxl={roleId == Role.ADMIN ? 16 : 24} style={{ marginTop: 10 }}>
          <Table rowKey={'HourTourID'} columns={columns} locale={{ emptyText: 'No hay registros' }} dataSource={horas} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default TourHours;