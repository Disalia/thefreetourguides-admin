import { EuroOutlined, PercentageOutlined, SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Input, Row, Switch } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import { createAffiliate, getAffiliateById, updateAffiliateById } from '../../providers/affiliates.providers';

interface AffiliateData {
  AffiEnabled: boolean;
  AffiName?: string;
  AffiCode?: string;
  newCode?: boolean;
  AffiCommission?: number;
  AffiFTCommission?: number;
}

const AffiliateForm = ({ editing = false }: { editing?: boolean }) => {
  const { affiId } = useParams<{ affiId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<AffiliateData>({ AffiEnabled: true });
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const cargarData = async () => {
      if (editing && affiId) {
        try {
          const p = await getAffiliateById(affiId);
          setDatos({ ...p, newCode: false });
        } catch (error) {
          console.error("Error loading affiliate:", error);
        }
      }
    };
    cargarData();
  }, [affiId, editing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: unknown) => setDatos({ ...datos, [n]: v });

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (datos.AffiCommission !== undefined && datos.AffiCommission >= 0) {
      setLoading(true);

      let data = { ...datos };
      if (data.AffiFTCommission) data.AffiFTCommission = parseFloat(data.AffiFTCommission as unknown as string); // Type assertion for parseFloat

      try {
        if (editing && affiId) {
          data = await updateAffiliateById(affiId, data);
        } else {
          data = await createAffiliate(data);
        }

        if (data) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el afiliado.');
          navigate('/affiliates');
        }
      } catch (error) {
        console.error("Error saving affiliate:", error);
        messageApi.error("Failed to save affiliate");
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
        { title: 'Afiliados' },
        ...(editing ? [{ title: datos.AffiCode }] : []),
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Afiliado'}>
            <form onSubmit={sendForm}>
              <Row>
                <Col md={24} lg={24} style={{ paddingRight: 5, marginBottom: 10 }}>
                  <OTInput name={'AffiName'}
                    onChange={handleChange}
                    value={datos['AffiName']}
                    placeholder={'Nombre Afiliado'}
                  />
                </Col>
                {editing
                  ? <>
                    <Col md={24} lg={12} style={{ paddingRight: 5, marginBottom: 10 }}>
                      <Input name={'AffiCode'} value={datos['AffiCode']} disabled />
                    </Col>
                    <Col md={24} lg={12} style={{ paddingLeft: 5, marginBottom: 10 }}>
                      <Switch checked={datos.newCode} id={"newCode"}
                        onChange={v => handleChangeAntd('newCode', v)}
                      /><label htmlFor={"newCode"} style={{ fontSize: 16, marginLeft: 10 }}>Nuevo Código</label>
                    </Col>
                  </>
                  : null
                }
                <Col md={24} lg={12} style={{ paddingRight: 5, marginBottom: 10 }}>
                  <OTInput name={'AffiCommission'}
                    onChange={handleChange}
                    value={datos['AffiCommission']?.toString()}
                    placeholder={'Comisión (sin %)'}
                    suffix={<PercentageOutlined />}
                  />
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5, marginBottom: 10 }}>
                  <OTInput name={'AffiFTCommission'}
                    onChange={handleChange}
                    value={datos['AffiFTCommission']?.toString()}
                    placeholder={'Comisión Freetour 0,00'}
                    suffix={<EuroOutlined />}
                  />
                </Col>

                <Col md={24} lg={24} style={{ marginBottom: 10 }}>
                  <Switch checked={datos.AffiEnabled} id={"AffiEnabled"}
                    onChange={v => handleChangeAntd('AffiEnabled', v)}
                  /><label htmlFor={"AffiEnabled"} style={{ fontSize: 16, marginLeft: 10 }}>Habilitado</label>
                </Col>
                <Col md={24}>
                  <Button style={{ float: 'right' }} type='primary' htmlType='submit' loading={loading}>
                    <SaveOutlined />Guardar Datos</Button>
                </Col>
              </Row>
            </form>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AffiliateForm;