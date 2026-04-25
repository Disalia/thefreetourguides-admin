import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import OTLocaleSelector from '../../components/Selectors/OTLocaleSelector';
import { apiInstance, getCountryById, getCountryTranslationById } from '../../providers/apis.providers';

interface CountryTranslationData {
  CounTranName?: string;
  LocaID?: number;
}

const PaisI18nForm = ({ editing = false }: { editing?: boolean }) => {
  const { counId, counTranId } = useParams<{ counId?: string; counTranId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  const [datos, setDatos] = useState<CountryTranslationData>({ CounTranName: '' });
  const [loading, setLoading] = useState<boolean>(true);
  const [nombrePais, setNombrePais] = useState<string>('Cargando...');

  useEffect(() => {
    const cargarData = async () => {
      if (counId) {
        try {
          const { CounName: counName } = await getCountryById(Number(counId));
          setNombrePais(counName);

          if (editing && counTranId) {
            const countryTranslation = await getCountryTranslationById(Number(counTranId));
            setDatos({ ...countryTranslation });
          }
        } catch (error) {
          console.error("Error loading country translation data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, counId, counTranId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: string | number | undefined) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.CounTranName && datos.CounTranName.length > 0 && datos.LocaID !== undefined) {

      setLoading(true);

      try {
        let response;
        const data = { ...datos };

        if (editing && counTranId) {
          response = await apiInstance.put('/countries/i18n/' + counTranId, data);
        } else {
          const newData = { ...data, CounID: counId }; // Add CounID for new translations
          response = await apiInstance.post('/countries/i18n/', newData);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la traducción al pais.');
          if (counId) {
            navigate('/countries/' + counId + '/i18n');
          }
        }
      } catch (error) {
        console.error("Error saving country translation:", error);
        messageApi.error("Failed to save country translation");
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
        { title: 'Paises' },
        { title: nombrePais },
        { title: 'Traducciones' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Traducción ' + nombrePais}>
            <Row>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'CounTranName'}
                  onChange={handleChange}
                  value={datos['CounTranName']}
                  placeholder={'Traducción'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                {!loading ? <OTLocaleSelector value={datos['LocaID']} onChange={v => handleChangeAntd('LocaID', v)} style={{ width: '100%' }} /> : null}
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

export default PaisI18nForm;