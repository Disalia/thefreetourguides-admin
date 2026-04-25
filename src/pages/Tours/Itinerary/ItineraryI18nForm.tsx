import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../../components/OTInput';
import OTLocaleSelector from '../../../components/Selectors/OTLocaleSelector';
import { apiInstance, getItineraryTourById, getItineraryTranslationById } from '../../../providers/apis.providers';

interface ItineraryTranslationData {
  ItinTranName?: string;
  ItinTranDesc?: string;
  LocaID?: number;
}

const ItineraryI18nForm = ({ editing = false }: { editing?: boolean }) => {
  const { tourId, itinTourId, itinTranId } = useParams<{ tourId?: string; itinTourId?: string; itinTranId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  const [datos, setDatos] = useState<ItineraryTranslationData>({ ItinTranName: '', ItinTranDesc: '' });
  const [loading, setLoading] = useState<boolean>(true);
  const [nombreItinerario, setNombreItinerario] = useState<string>('Cargando...');

  useEffect(() => {
    const cargarData = async () => {
      if (itinTourId) {
        try {
          const { ItinTourName: itinTourName } = await getItineraryTourById(Number(itinTourId));
          setNombreItinerario(itinTourName);

          if (editing && itinTranId) {
            const iT = await getItineraryTranslationById(Number(itinTranId));
            setDatos({ ...iT });
          }
        } catch (error) {
          console.error("Error loading itinerary translation data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, itinTourId, itinTranId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: string | number | undefined) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.ItinTranName && datos.ItinTranName.length > 0 &&
      datos.ItinTranDesc && datos.ItinTranDesc.length > 0 && datos.LocaID !== undefined) {

      setLoading(true);

      try {
        const data = {
          ...datos, 
          ItinTourID: itinTourId ? Number(itinTourId) : undefined
        };

        let response;
        if (editing && itinTranId) {
          response = await apiInstance.put('/tours/itineraries/i18n/' + itinTranId, data);
        } else {
          response = await apiInstance.post('/tours/itineraries/i18n/', data);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la traducción del itinerario.');
          if (tourId && itinTourId) {
            navigate('/tours/' + tourId + '/itineraries/' + itinTourId + '/i18n');
          }
        }
      } catch (error) {
        console.error("Error saving itinerary translation:", error);
        messageApi.error("Failed to save itinerary translation");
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
        { title: '...' },
        { title: 'Itinerario' },
        { title: nombreItinerario },
        { title: 'Traducciones' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Traducción ' + nombreItinerario}>
            <Row>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'ItinTranName'}
                  onChange={handleChange}
                  value={datos['ItinTranName']}
                  placeholder={'Nombre Itinerario'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                {!loading ? <OTLocaleSelector value={datos['LocaID']} onChange={v => handleChangeAntd('LocaID', v)} style={{ width: '100%' }} /> : null}
              </Col>
              <Col lg={24} style={{ paddingRight: 10 }}>
                <OTInput name={'ItinTranDesc'}
                  onChange={handleChange}
                  value={datos['ItinTranDesc']}
                  placeholder={'Descripción'} style={{ marginBottom: 10 }}
                />
              </Col>
            </Row>
            <Button style={{ float: 'right' }} type='primary'
              onClick={sendForm} loading={loading}
            >
              <SaveOutlined />Guardar Datos
            </Button>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ItineraryI18nForm;