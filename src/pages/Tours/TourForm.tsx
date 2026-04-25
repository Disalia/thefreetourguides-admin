import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row, Switch } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import OTInputFile from '../../components/OTInputFile';
import OTCitySelector from '../../components/Selectors/OTCitySelector';
import OTTourTypeSelector from '../../components/Selectors/OTTourTypeSelector';
import { fileToBase64, toUrlFile } from '../../helpers/files';
import { apiInstance, getTourById } from '../../providers/apis.providers';
import { cleanExtension } from '../../utils/files.utils';
import { getSlugText } from '../../utils/strings.utils';

interface TourData {
  TourName?: string;
  TourDuration?: string;
  TourDirection?: string;
  TourLat?: string;
  TourLng?: string;
  CityID?: number;
  TourType?: number;
  TourOrderPos?: number;
  TourCloseMinsBefore?: number;
  TourAskAssistantInfo?: boolean;
  AskTourFullname?: boolean;
  AskTourIdentification?: boolean;
  AskTourCountry?: boolean;
  AskTourCountryProvince?: boolean;
  AskTourAge?: boolean;
  TourMainPhoto?: string;
  TourBigPhoto?: string;
}

interface Archivos {
  main: File | null;
  big: File | null;
}

const TourForm = ({ editing = false }: { editing?: boolean }) => {
  const { tourId } = useParams<{ tourId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  const [tourSlug, setTourSlug] = useState<string>('');
  const [datos, setDatos] = useState<TourData>({
    TourName: '',
    TourDuration: '',
    TourDirection: '',
    TourLat: '',
    TourLng: '',
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [archivos, setArchivos] = useState<Archivos>({
    main: null, big: null,
  });

  useEffect(() => {
    const cargarData = async () => {
      if (editing && tourId) {
        try {
          const tour = await getTourById(Number(tourId));
          setDatos({ 
            ...tour,
            TourDuration: tour.TourDuration?.toString()
          });
        } catch (error) {
          console.error("Error loading tour:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, tourId]);

  useEffect(() => {
    setTourSlug(getSlugText(tourSlug));
  }, [tourSlug]);

  useEffect(() => {
    if (datos.TourName) {
      setTourSlug(getSlugText(datos.TourName));
    }
  }, [datos.TourName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeImage = (n: string, f: File | null) => setArchivos({ ...archivos, [n]: f });
  const handleChangeAntd = (n: string, v: string | number | boolean | undefined) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.TourName && datos.TourName.length > 0 &&
      datos.CityID !== undefined &&
      tourSlug.length > 0 &&
      datos.TourDirection && datos.TourDirection.length > 0 &&
      datos.TourDuration && datos.TourDuration.toString().length > 0 &&
      datos.TourLat && datos.TourLat.toString().length > 0 &&
      datos.TourLng && datos.TourLng.toString().length > 0 &&
      (editing || (archivos.big !== null && archivos.main !== null))) {

      setLoading(true);

      // Create form data with converted values
      const formData = { 
        ...datos, 
        TourSlug: tourSlug,
        TourDuration: datos.TourDuration ? Number(datos.TourDuration) : undefined,
        TourOrderPos: datos.TourOrderPos ? Number(datos.TourOrderPos) : undefined,
        TourCloseMinsBefore: datos.TourCloseMinsBefore ? Number(datos.TourCloseMinsBefore) : undefined,
        TourLat: datos.TourLat ? Number(datos.TourLat) : undefined,
        TourLng: datos.TourLng ? Number(datos.TourLng) : undefined
      };

      // Extend the data type to include file properties
      const apiData: typeof formData & { main?: string; mainExt?: string; big?: string; bigExt?: string } = { ...formData };
      
      if (archivos.main !== null) {
        apiData.main = await fileToBase64(archivos.main);
        apiData.mainExt = archivos.main ? cleanExtension(archivos.main) : '';
      }
      if (archivos.big !== null) {
        apiData.big = await fileToBase64(archivos.big);
        apiData.bigExt = archivos.big ? cleanExtension(archivos.big) : '';
      }

      try {
        let response;
        if (editing && tourId) {
          response = await apiInstance.put('/tours/' + tourId, apiData);
        } else {
          response = await apiInstance.post('/tours', apiData);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el tour');
          navigate('/tours');
        }
      } catch (error) {
        console.error("Error saving tour:", error);
        messageApi.error("Failed to save tour");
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
        { title: 'Tour' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Tour'}>
            <Row>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'TourName'}
                  onChange={handleChange}
                  value={datos['TourName']}
                  placeholder={'Nombre'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                <OTTourTypeSelector value={datos['TourType']}
                  onChange={v => handleChangeAntd('TourType', v)}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col lg={12} style={{ paddingRight: 10 }}>
                {!loading ? <OTCitySelector value={datos['CityID']} onChange={v => handleChangeAntd('CityID', v)} style={{ width: '100%' }} /> : null}
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                <OTInput name={'tourSlug'}
                  onChange={({ target: t }) => setTourSlug(t.value)}
                  value={tourSlug}
                  placeholder={'Slug: freetour-santiago'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'TourOrderPos'}
                  onChange={handleChange}
                  value={datos['TourOrderPos']?.toString()} // Convert to string for input
                  placeholder={'Orden'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                <OTInput name={'TourDuration'}
                  onChange={handleChange}
                  value={datos['TourDuration']}
                  placeholder={'Duración (minutos)'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'TourDirection'}
                  onChange={handleChange}
                  value={datos['TourDirection']}
                  placeholder={'Dirección escrita'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                <OTInput name={'TourLat'}
                  onChange={handleChange}
                  value={datos['TourLat']}
                  placeholder={'Latitud'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'TourLng'}
                  onChange={handleChange}
                  value={datos['TourLng']}
                  placeholder={'Longitud'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                <OTInput name={'TourCloseMinsBefore'}
                  onChange={handleChange}
                  value={datos['TourCloseMinsBefore']?.toString()} // Convert to string for input
                  placeholder={'Minutos Cierre Antelación'} style={{ marginBottom: 10 }}
                />
              </Col>
            </Row>
            <Row>
              <Col lg={24} style={{ marginBottom: 10 }}>
                <Switch checked={datos.TourAskAssistantInfo} id={"TourAskAssistantInfo"}
                  onChange={v => handleChangeAntd('TourAskAssistantInfo', v)}
                /><label htmlFor={"TourAskAssistantInfo"} style={{ fontSize: 14, marginLeft: 10 }}>Solicitar Info Asistentes</label>
              </Col>
              {datos.TourAskAssistantInfo
                ? <>
                  <Col lg={24} style={{ marginBottom: 10 }}>
                    <label style={{ fontSize: 16 }}>Info Asistentes</label>
                  </Col>
                  <Col lg={24} style={{ marginBottom: 10 }}>
                    <Switch checked={datos.AskTourFullname} id={"AskTourFullname"}
                      onChange={v => handleChangeAntd('AskTourFullname', v)}
                    /><label htmlFor={"AskTourFullname"} style={{ fontSize: 14, marginLeft: 10 }}>Solicitar Nombre Completo</label>
                  </Col>
                  <Col lg={24} style={{ marginBottom: 10 }}>
                    <Switch checked={datos.AskTourIdentification} id={"AskTourIdentification"}
                      onChange={v => handleChangeAntd('AskTourIdentification', v)}
                    /><label htmlFor={"AskTourIdentification"} style={{ fontSize: 14, marginLeft: 10 }}>Solicitar Identificación</label>
                  </Col>
                  <Col lg={24} style={{ marginBottom: 10 }}>
                    <Switch checked={datos.AskTourCountry} id={"AskTourCountry"}
                      onChange={v => handleChangeAntd('AskTourCountry', v)}
                    /><label htmlFor={"AskTourCountry"} style={{ fontSize: 14, marginLeft: 10 }}>Solicitar Nacionalidad</label>
                  </Col>
                  <Col lg={24} style={{ marginBottom: 10 }}>
                    <Switch checked={datos.AskTourCountryProvince} id={"AskTourCountryProvince"}
                      onChange={v => handleChangeAntd('AskTourCountryProvince', v)}
                    /><label htmlFor={"AskTourCountryProvince"} style={{ fontSize: 14, marginLeft: 10 }}>Solicitar País (Provincia para España)</label>
                  </Col>
                  <Col lg={24} style={{ marginBottom: 10 }}>
                    <Switch checked={datos.AskTourAge} id={"AskTourAge"}
                      onChange={v => handleChangeAntd('AskTourAge', v)}
                    /><label htmlFor={"AskTourAge"} style={{ fontSize: 14, marginLeft: 10 }}>Solicitar Edad</label>
                  </Col>
                </>
                : null
              }
            </Row>
            <OTInputFile onChange={f => handleChangeImage('main', f)}
              title={'Imagen Principal'}
              previewUrl={datos['TourMainPhoto'] ? toUrlFile(datos['TourMainPhoto']) : false}
            />
            <OTInputFile onChange={f => handleChangeImage('big', f)}
              title={'Imagen Grande'}
              previewUrl={datos['TourBigPhoto'] ? toUrlFile(datos['TourBigPhoto']) : false}
            />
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

export default TourForm;