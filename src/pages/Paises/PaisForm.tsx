import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import { apiInstance, getCountryById } from '../../providers/apis.providers';

interface CountryData {
  CounName?: string;
}

const PaisForm = ({ editing = false }: { editing?: boolean }) => {
  const { counId } = useParams<{ counId?: string }>();
  const [datos, setDatos] = useState<CountryData>({ CounName: '' });
  const [loading, setLoading] = useState<boolean>(false);

  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  useEffect(() => {
    const cargarData = async () => {
      if (editing && counId) {
        try {
          const country = await getCountryById(Number(counId));
          setDatos({ ...country });
        } catch (error) {
          console.error("Error loading country:", error);
        }
      }
    };
    cargarData();
  }, [counId, editing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (datos.CounName && datos.CounName.length > 0) {

      setLoading(true);

      try {
        let response;
        const data = { ...datos };

        if (editing && counId) {
          response = await apiInstance.put('/countries/' + counId, data);
        } else {
          response = await apiInstance.post('/countries', data);
        }

        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el pais');
          navigate('/countries');
        }
      } catch (error) {
        console.error("Error saving country:", error);
        messageApi.error("Failed to save country");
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
        { title: 'Pais' },
        ...(editing ? [{ title: datos.CounName }] : []),
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Pais'}>
            <form onSubmit={sendForm}>
              <OTInput name={'CounName'}
                onChange={handleChange}
                value={datos['CounName']}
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

export default PaisForm;