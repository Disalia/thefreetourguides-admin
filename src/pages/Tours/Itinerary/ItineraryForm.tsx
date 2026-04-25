import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row, TimePicker } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../../components/OTInput';
import { formatOnlyTime } from '../../../constants/dates';
import { apiInstance, getItineraryTourById, getTourById } from '../../../providers/apis.providers';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

interface ItineraryData {
  ItinTourName?: string;
  ItinTourHour: Dayjs;
  ItinTourOrder?: number;
}

const ItineraryForm = ({ editing = false }: { editing?: boolean }) => {
  const { tourId, itinTourId } = useParams<{ tourId?: string; itinTourId?: string }>();
  const [datos, setDatos] = useState<ItineraryData>({ ItinTourName: '', ItinTourHour: dayjs() });
  const [loading, setLoading] = useState<boolean>(true);
  const [tour, setTour] = useState<{ TourName: string }>({ TourName: 'Cargando...' });

  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  useEffect(() => {
    const cargarData = async () => {
      if (tourId) {
        try {
          const t = await getTourById(Number(tourId));
          setTour(t);

          if (editing && itinTourId) {
            const itinTour = await getItineraryTourById(Number(itinTourId));
            setDatos({ ...itinTour, ItinTourHour: dayjs(itinTour.ItinTourHour.substring(0, 19)) });
          }
        } catch (error) {
          console.error("Error loading itinerary data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [itinTourId, editing, tourId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: string | number | Dayjs | undefined) => setDatos({ ...datos, [n]: v });

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (datos.ItinTourName && datos.ItinTourName.length > 0) {

      setLoading(true);

      try {
        const data = { 
          ...datos,
          ItinTourOrder: Number(datos.ItinTourOrder),
          TourID: tourId ? Number(tourId) : undefined,
          ItinTourHour: '1970-01-01T' + datos.ItinTourHour.format(formatOnlyTime) + ':00.000Z'
        };

        let response;
        if (editing && itinTourId) {
          response = await apiInstance.put('/tours/itineraries/' + itinTourId, data);
        } else {
          response = await apiInstance.post('/tours/itineraries', data);
        }

        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el paso.');
          if (tourId) {
            navigate('/tours/' + tourId + '/settings');
          }
        }
      } catch (error) {
        console.error("Error saving itinerary:", error);
        messageApi.error("Failed to save itinerary");
      } finally {
        setLoading(false);
      }
    } else {
      messageApi.warning('Complete todos los campos.');
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Tours' },
        { title: tour.TourName },
        { title: 'Itinerario' },
        ...(editing ? [{ title: datos.ItinTourName }] : []),
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Paso'}>
            <form onSubmit={sendForm}>
              <Row>
                <Col md={24} lg={12} style={{ paddingRight: 5 }}>
                  <OTInput name={'ItinTourOrder'}
                    onChange={handleChange}
                    value={datos['ItinTourOrder']?.toString()} // Convert to string for input
                    placeholder={'Orden'} style={{ marginBottom: 10 }}
                  />
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5 }}>
                  <TimePicker name={'ItinTourHour'}
                    onChange={v => handleChangeAntd('ItinTourHour', v)}
                    value={datos['ItinTourHour']} format={formatOnlyTime}
                    placeholder={'Hora'} style={{ marginBottom: 10, width: '100%' }}
                  />
                </Col>
              </Row>
              <OTInput name={'ItinTourName'}
                onChange={handleChange}
                value={datos['ItinTourName']}
                placeholder={'Nombre'} style={{ marginBottom: 10 }}
              />
              <Button style={{ float: 'right' }} type='primary' loading={loading} htmlType='submit'>
                <SaveOutlined />Guardar Datos
              </Button>
            </form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ItineraryForm;