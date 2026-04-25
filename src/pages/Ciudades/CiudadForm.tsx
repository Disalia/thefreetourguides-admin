import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Input, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import OTInputFile from '../../components/OTInputFile';
import OTCountrySelector from '../../components/Selectors/OTCountrySelector';
import { fileToBase64, toUrlFile } from '../../helpers/files';
import { apiInstance, getCityById } from '../../providers/apis.providers';
import { cleanExtension } from '../../utils/files.utils';
import { getSlugText } from '../../utils/strings.utils';

interface CityData {
  CityName?: string;
  CounID?: number;
  CityOrderPos?: number;
  CityTimezone?: string;
  CityMainPhoto?: string;
  CityBigPhoto?: string;
}

interface Archivos {
  main: File | null;
  big: File | null;
}

const CiudadForm = ({ editing = false }: { editing?: boolean }) => {
  const { cityId } = useParams<{ cityId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<CityData>({ CityName: '' });
  const [loading, setLoading] = useState<boolean>(true);
  const [citySlug, setCitySlug] = useState<string>('');
  const [archivos, setArchivos] = useState<Archivos>({
    main: null, big: null,
  });

  useEffect(() => {
    const cargarData = async () => {
      if (editing && cityId) {
        try {
          const city = await getCityById(parseInt(cityId, 10));
          setDatos({ ...city });
        } catch (error) {
          console.error("Error loading city:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, cityId]);

  useEffect(() => {
    setCitySlug(getSlugText(citySlug));
  }, [citySlug]);

  useEffect(() => {
    if (datos.CityName) {
      setCitySlug(getSlugText(datos.CityName));
    }
  }, [datos.CityName]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeImage = (n: string, f: File | null) => setArchivos({ ...archivos, [n]: f });
  const handleChangeAntd = (n: string, v: unknown) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.CityName && datos.CityName.length > 0 && datos.CounID !== undefined && (editing || (archivos.big !== null && archivos.main !== null))) {

      setLoading(true);

      const data: Record<string, unknown> = { ...datos, CitySlug: citySlug }; // Using Record<string, unknown> instead of 'any'

      if (archivos.main !== null) {
        data.main = await fileToBase64(archivos.main);
        data.mainExt = cleanExtension(archivos.main);
      } else if (editing && datos.CityMainPhoto) {
        // Keep existing photo when editing and no new file is selected
        data.CityMainPhoto = datos.CityMainPhoto;
      }
      
      if (archivos.big !== null) {
        data.big = await fileToBase64(archivos.big);
        data.bigExt = cleanExtension(archivos.big);
      } else if (editing && datos.CityBigPhoto) {
        // Keep existing photo when editing and no new file is selected
        data.CityBigPhoto = datos.CityBigPhoto;
      }

      try {
        let response;
        if (editing && cityId) {
          response = await apiInstance.put('/cities/' + parseInt(cityId, 10), data);
        } else {
          response = await apiInstance.post('/cities', data);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la ciudad');
          navigate('/cities');
        }
      } catch (error) {
        console.error("Error saving city:", error);
        messageApi.error("Failed to save city");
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
        { title: 'Ciudad' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Ciudad'}>
            <Row>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'CityName'}
                  onChange={handleChange}
                  value={datos['CityName']}
                  placeholder={'Nombre'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                {!loading ? <OTCountrySelector value={datos['CounID']} onChange={v => handleChangeAntd('CounID', v)} style={{ width: '100%' }} /> : null}
              </Col>
            </Row>
            <Row>
              <Col md={12} style={{ paddingRight: 10 }}>
                <OTInput name={'CitySlug'}
                  onChange={({ target: t }) => setCitySlug(t.value)}
                  value={citySlug}
                  placeholder={'Slug: santiago-de-compostela'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col md={12} style={{ paddingLeft: 10 }}>
                <OTInput name={'CityOrderPos'}
                  onChange={(e) => {
                    const value = e.target.value;
                    setDatos({ ...datos, CityOrderPos: value ? parseInt(value, 10) : undefined });
                  }}
                  value={datos['CityOrderPos']?.toString() || ''} // Convert to string for input
                  placeholder={'Orden'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col md={12} style={{ paddingRight: 10, marginBottom: 10 }}>
                <Input name={'CityTimezone'}
                  onChange={handleChange}
                  value={datos['CityTimezone']}
                  placeholder={'Timezone: Europe/Lisbon'}
                />
                <a target="_blank" href={'https://momentjs.com/timezone/'}>Mapa con los nombres de los timezones</a>
              </Col>
            </Row>
            <OTInputFile onChange={f => handleChangeImage('main', f)}
              title={'Imagen Principal'} previewUrl={editing && datos.CityMainPhoto ? toUrlFile(datos.CityMainPhoto) : false}
            />
            <OTInputFile onChange={f => handleChangeImage('big', f)}
              title={'Imagen Grande'} previewUrl={editing && datos.CityBigPhoto ? toUrlFile(datos.CityBigPhoto) : false}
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

export default CiudadForm;