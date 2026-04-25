import { EuroOutlined, MailOutlined, PercentageOutlined, PhoneOutlined, SaveOutlined, UserOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import { apiInstance, getProviderById } from '../../providers/apis.providers';

interface ProviderData {
  ProvName?: string;
  ProvEmail?: string;
  ProvPhone?: string;
  ProvCommission?: number;
  ProvFTCommission?: number;
}

const ProveedorForm = ({ editing = false }: { editing?: boolean }) => {
  const { provId } = useParams<{ provId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<ProviderData>({});
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const cargarData = async () => {
      if (editing && provId) {
        try {
          const p = await getProviderById(Number(provId));
          setDatos({ ...p });
        } catch (error) {
          console.error("Error loading provider:", error);
        }
      }
    };
    cargarData();
  }, [provId, editing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (datos.ProvName && datos.ProvName.length > 0) {

      setLoading(true);

      const data = { ...datos };
      data.ProvFTCommission = parseFloat(data.ProvFTCommission as unknown as string) || 0; // Type assertion for parseFloat

      try {
        let response;
        if (editing && provId) {
          response = await apiInstance.put('/providers/' + provId, data);
        } else {
          response = await apiInstance.post('/providers', data);
        }

        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el proveedor.');
          navigate('/providers');
        }
      } catch (error) {
        console.error("Error saving provider:", error);
        messageApi.error("Failed to save provider");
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
        { title: 'Proveedores' },
        ...(editing ? [{ title: datos.ProvName }] : []),
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={editing ? 'Editar proveedor' : 'Agregar proveedor'}>
            <form onSubmit={sendForm}>
              <OTInput name={'ProvName'}
                onChange={handleChange}
                value={datos['ProvName']}
                placeholder={'Nombre'} style={{ marginBottom: 10 }}
                prefix={<UserOutlined />}
              />
              <OTInput name={'ProvEmail'}
                onChange={handleChange}
                value={datos['ProvEmail']}
                placeholder={'Correo Electrónico'} style={{ marginBottom: 10 }}
                prefix={<MailOutlined />}
              />
              <OTInput name={'ProvPhone'}
                onChange={handleChange}
                value={datos['ProvPhone']}
                placeholder={'Número de Teléfono'} style={{ marginBottom: 10 }}
                prefix={<PhoneOutlined />}
              />
              <OTInput name={'ProvCommission'}
                onChange={handleChange}
                value={datos['ProvCommission']?.toString()}
                placeholder={'Comisión (sin %)'} style={{ marginBottom: 10 }}
                suffix={<PercentageOutlined />}
              />
              <OTInput name={'ProvFTCommission'}
                onChange={handleChange}
                value={datos['ProvFTCommission']?.toString()}
                placeholder={'Comisión FreeTour'} style={{ marginBottom: 10 }}
                suffix={<EuroOutlined />}
              />
              {/* <OTLocaleSelector onChange={v => handleChangeAntd('LocaID', v)} value={datos['LocaID']} style={{ width: '100%', marginBottom: 10 }} /> */}
              <Button style={{ float: 'right' }} type='primary' htmlType='submit' loading={loading}>
                <SaveOutlined />Guardar Datos
              </Button>
            </form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default ProveedorForm;