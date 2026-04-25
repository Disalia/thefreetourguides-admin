import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row, Switch } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import OTLocaleSelector from '../../components/Selectors/OTLocaleSelector';
import { apiInstance, getCityById, getCityTranslationById } from '../../providers/apis.providers';

interface CityTranslationData {
  CityTranName?: string;
  CityTranHook?: string;
  LocaID?: number;
  CityTranMainPage?: boolean;
}

const CiudadI18nForm = ({ editing = false }: { editing?: boolean }) => {
  const { cityId, cityTranId } = useParams<{ cityId?: string; cityTranId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  const [datos, setDatos] = useState<CityTranslationData>({ CityTranName: '', CityTranHook: '' });
  const [loading, setLoading] = useState<boolean>(false);
  const [nombreCiudad, setNombreCiudad] = useState<string>('Cargando...');

  useEffect(() => {
    const cargarData = async () => {
      if (cityId) {
        try {
          const { CityName: cityName } = await getCityById(parseInt(cityId as string, 10));
          setNombreCiudad(cityName);

          if (editing && cityTranId) {
            const countryTranslation = await getCityTranslationById(parseInt(cityTranId as string, 10));
            setDatos({ ...countryTranslation });
          }
        } catch (error) {
          console.error("Error loading city translation data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, cityId, cityTranId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: unknown) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.CityTranName && datos.CityTranName.length > 0 && datos.CityTranHook && datos.CityTranHook.length > 0 && datos.LocaID !== undefined) {

      setLoading(true);

      try {
        let response;
        const data: Record<string, unknown> = { ...datos }; // Using Record<string, unknown> instead of 'any'

        if (editing && cityTranId) {
          response = await apiInstance.put('/cities/i18n/' + parseInt(cityTranId as string, 10), data);
        } else {
          data.CityID = parseInt(cityId as string, 10); // Add CityID for new translations
          response = await apiInstance.post('/cities/i18n/', data);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la traducción al pais.');
          if (cityId) {
            navigate('/cities/' + cityId + '/i18n');
          }
        }
      } catch (error) {
        console.error("Error saving city translation:", error);
        messageApi.error("Failed to save city translation");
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
        { title: 'Ciudades' },
        { title: nombreCiudad },
        { title: 'Traducciones' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Traducción ' + nombreCiudad}>
            <Switch checked={datos['CityTranMainPage']} onChange={v => setDatos({ ...datos, 'CityTranMainPage': v })}
              checkedChildren={'Mostrar En Página Inicial'} unCheckedChildren={'No Mostrar En Página Inicial'}
              style={{ marginBottom: 10 }}
            />
            <Row>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'CityTranName'}
                  onChange={handleChange}
                  value={datos['CityTranName']}
                  placeholder={'Nombre Ciudad'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                {!loading ? <OTLocaleSelector value={datos['LocaID']} onChange={v => handleChangeAntd('LocaID', v)} style={{ width: '100%' }} /> : null}
              </Col>
              <Col lg={24} style={{ paddingRight: 10 }}>
                <OTInput name={'CityTranHook'}
                  onChange={handleChange}
                  value={datos['CityTranHook']}
                  placeholder={'Hook Ciudad'} style={{ marginBottom: 10 }}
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

export default CiudadI18nForm;