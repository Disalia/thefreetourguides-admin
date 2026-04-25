import { SaveOutlined, StopOutlined } from "@ant-design/icons";
import { Button, Card, Col, Input, App, Row } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTConfirmation from "../../components/OTConfirmation";
import { formatOnlyDate } from "../../constants/dates";
import { getHourTourById, updateHourTourById, type HourTourById } from "../../providers/hourTours.providers";
import { mySQLToFormat } from "../../utils/dates.utils";
import queryString from 'query-string';

interface HourTour extends HourTourById {
  notUsed?: number;
  HourTourTime?: string;
  HourTourMaxPeople?: number;
}

const PlacesAvailableForm = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { hourTourId } = useParams<{ hourTourId?: string }>();
  const [hourTour, setHourTour] = useState<HourTour>();
  const [loading, setLoading] = useState<boolean>(false);

  const { r } = queryString.parse(window.location.search);

  const [showAskClosed, setShowAskClosed] = useState<boolean>(false);

  useEffect(() => {
    const loadData = async () => {
      if (hourTourId) {
        setLoading(true);
        try {
          const ht = await getHourTourById(hourTourId);
          // Convert the returned object to HourTour type
          setHourTour({ 
            ...ht,
            HourTour: ht.HourTour, // This is already in the correct format
            HourTourAvailable: ht.HourTourAvailable,
            used: ht.used,
            notUsed: ht.HourTourAvailable - parseInt(ht.used),
            HourTourTime: typeof ht.HourTour === 'string' ? ht.HourTour.substring(11, 16) : '',
            HourTourMaxPeople: ht.HourTourAvailable
          });
        } catch (error) {
          console.error("Error loading hour tour:", error);
        }
        setLoading(false);
      }
    };
    loadData();
  }, [hourTourId]);

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (hourTourId && hourTour) {
      setLoading(true);

      const id = 'update-' + hourTourId;
      message.loading({ content: 'Actualizando Disponibilidad...', key: id });

      try {
        await updateHourTourById(hourTourId, { HourTourAvailable: hourTour.HourTourAvailable });
        message.success({ content: 'Disponibilidad Actualizada', key: id });
      } catch (error) {
        console.error("Error updating availability:", error);
        message.error({ content: 'Error actualizando disponibilidad', key: id });
      } finally {
        navigate(r?.toString() ?? `/placesAvailables`);
      }
    }
  };

  const handleCloseAvaiable = async () => {
    if (hourTourId && hourTour) {
      setLoading(true);

      const id = 'close-' + hourTourId;
      message.loading({ content: 'Cerrando Disponibilidad...', key: id });

      try {
        await updateHourTourById(hourTourId, { HourTourAvailable: parseInt(hourTour.used) });
        message.success({ content: 'Disponibilidad Cerrada', key: id });
      } catch (error) {
        console.error("Error closing availability:", error);
        message.error({ content: 'Error cerrando disponibilidad', key: id });
      } finally {
        navigate(r?.toString() ?? `/placesAvailables`);
      }
    }
  };

  if (!hourTour) {
    return null;
  }

  return (
    <>
      <OTConfirmation
        visible={showAskClosed}
        title="Cerrar Disponibilidad"
        onOk={handleCloseAvaiable}
        onCancel={async () => setShowAskClosed(false)}
      >
        ¿Está seguro que desea cerrar la disponibilidad? Puede agregar plazas disponibles más tarde si lo desea.
      </OTConfirmation>
      <Row>
        <Col span={24} md={22} lg={18} xl={16} xxl={14}>
          <Card title={<>Editor Disponibilidad:&ensp;
            {typeof hourTour.HourTour === 'string'
              ? mySQLToFormat('', formatOnlyDate) + ' ' + hourTour.HourTour?.substring(11, 16)
              : ''}
          </>} styles={{ body: { paddingTop: 12 } }}>
            <Button type='primary'
              icon={<StopOutlined />}
              onClick={() => setShowAskClosed(true)}
            >Cerrar Plazas </Button>
            <form onSubmit={sendForm} style={{ marginTop: 12 }}>
              <Row>
                <Col span={24} md={24} lg={8}>
                  <label style={{ fontSize: 15, fontWeight: 500 }}>Total Plazas:</label>
                  <Input value={hourTour.HourTourAvailable} style={{ width: '100%' }} onChange={e => {
                    const value = parseInt(e.target.value) || 0; // Handle NaN
                    setHourTour({
                      ...hourTour, notUsed: value - (parseInt(hourTour.used) ?? 0),
                      HourTourAvailable: value
                    });
                  }} />
                </Col>
                <Col span={24} md={24} lg={8}>
                  <label style={{ fontSize: 15, fontWeight: 500 }}>Usadas:</label>
                  <Input value={hourTour.used} style={{ width: '100%' }} disabled={true} />
                </Col>
                <Col span={24} md={24} lg={8}>
                  <label style={{ fontSize: 15, fontWeight: 500 }}>Disponibles:</label>
                  <Input value={hourTour.notUsed} style={{ width: '100%' }} onChange={e => {
                    const value = parseInt(e.target.value) || 0; // Handle NaN
                    setHourTour({
                      ...hourTour,
                      HourTourAvailable: (parseInt(hourTour.used) ?? 0) + value,
                      notUsed: value
                    });
                  }} />
                </Col>
                <Col span={24} >
                  <Button type={'primary'} htmlType={'submit'} loading={loading}
                    style={{ float: 'right', marginTop: 12 }}
                  ><SaveOutlined />Guardar Datos</Button>
                </Col>
              </Row>
            </form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default PlacesAvailableForm;