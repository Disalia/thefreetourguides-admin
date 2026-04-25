import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row, Switch } from 'antd';
import TextArea from 'antd/lib/input/TextArea';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import OTRichText from '../../components/OTRichText';
import OTLocaleSelector from '../../components/Selectors/OTLocaleSelector';
import { apiInstance, getTourById, getTourTranslationById } from '../../providers/apis.providers';

interface TourTranslationData {
  TourTranName?: string;
  TourTranSmallDesc?: string;
  TourTranDesc?: string;
  LocaID?: number;
  TourTranMainPage?: boolean;
  TourTranDetails?: string;
  TourTranItinerary?: string;
}

const TourI18nForm = ({ editing = false }: { editing?: boolean }) => {
  const { tourId, tourTranId } = useParams<{ tourId?: string; tourTranId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  const [datos, setDatos] = useState<TourTranslationData>({ TourTranName: '', TourTranSmallDesc: '', TourTranDesc: '' });
  const [loading, setLoading] = useState<boolean>(true);
  const [nombreCiudad, setNombreCiudad] = useState<string>('Cargando...');

  useEffect(() => {
    const cargarData = async () => {
      if (tourId) {
        try {
          const { TourName: tourName } = await getTourById(Number(tourId));
          setNombreCiudad(tourName);

          if (editing && tourTranId) {
            const countryTranslation = await getTourTranslationById(Number(tourTranId));
            setDatos({ ...countryTranslation });
          }
        } catch (error) {
          console.error("Error loading tour translation data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, tourId, tourTranId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: string | number | boolean | undefined) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.TourTranName && datos.TourTranName.length > 0 &&
      datos.TourTranSmallDesc && datos.TourTranSmallDesc.length > 0 &&
      datos.TourTranDesc && datos.TourTranDesc.length > 0 &&
      datos.LocaID !== undefined &&
      datos.TourTranDetails && datos.TourTranDetails.length > 0) {

      setLoading(true);

      try {
        let response;
        const data = { ...datos };

        if (editing && tourTranId) {
          response = await apiInstance.put('/tours/i18n/' + tourTranId, data);
        } else {
          const newData = { 
            ...data, 
            TourID: tourId ? Number(tourId) : undefined
          };
          response = await apiInstance.post('/tours/i18n/', newData);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la traducción al tour.');
          if (tourId) {
            navigate('/tours/' + tourId + '/i18n');
          }
        }
      } catch (error) {
        console.error("Error saving tour translation:", error);
        messageApi.error("Failed to save tour translation");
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
        { title: nombreCiudad },
        { title: 'Traducciones' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Traducción ' + nombreCiudad}>
            <Switch checked={datos['TourTranMainPage']} onChange={v => setDatos({ ...datos, 'TourTranMainPage': v })}
              checkedChildren={'Mostrar En Página Inicial'} unCheckedChildren={'No Mostrar En Página Inicial'}
              style={{ marginBottom: 10 }}
            />
            <Row>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'TourTranName'}
                  onChange={handleChange}
                  value={datos['TourTranName']}
                  placeholder={'Nombre Tour'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                {!loading ? <OTLocaleSelector value={datos['LocaID']} onChange={v => handleChangeAntd('LocaID', v)} style={{ width: '100%' }} /> : null}
              </Col>
            </Row>
            <OTInput name={'TourTranSmallDesc'}
              onChange={handleChange}
              value={datos['TourTranSmallDesc']}
              placeholder={'Pequeña Descripción'} style={{ marginBottom: 10 }}
            />
            <TextArea name={'TourTranDesc'}
              onChange={handleChange}
              value={datos['TourTranDesc']}
              placeholder={'Descripción'} style={{ marginBottom: 10 }}
            />
            <TextArea name={'TourTranItinerary'}
              onChange={handleChange}
              value={datos['TourTranItinerary']}
              placeholder={'Descripción Itinerario'} style={{ marginBottom: 10 }}
            />
            <OTRichText value={datos['TourTranDetails']} label={'Detalles: '} onChange={v => handleChangeAntd('TourTranDetails', v)} />
            <Button style={{ float: 'right', marginTop: 10 }} type='primary'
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

export default TourI18nForm;