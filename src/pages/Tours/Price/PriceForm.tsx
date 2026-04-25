import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row, Switch } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { apiInstance } from '../../../providers/apis.providers';
import { getPriceTourById } from '../../../providers/priceTours.providers';
import OTInput from '../../../components/OTInput';

interface PriceData {
  PricTourName?: string;
  PricTour?: string;
  PricTourAvailable?: string;
  PricTourReference?: boolean;
}

const PriceForm = ({ editing = false }: { editing?: boolean }) => {
  const { tourId, dateTourId, hourTourId, pricTourId } = useParams<{ tourId?: string; dateTourId?: string; hourTourId?: string; pricTourId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<PriceData>({
    PricTourName: '', PricTour: '', PricTourAvailable: '', PricTourReference: false
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (editing && pricTourId) {
        try {
          const priceTour = await getPriceTourById(pricTourId);
          setDatos(priceTour);
        } catch (error) {
          console.error("Error loading price data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, tourId, pricTourId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const sendForm = async () => {
    if (datos.PricTourName && datos.PricTourName.toString().length > 0 && datos.PricTour && datos.PricTour.toString().length > 0) {

      setLoading(true);

      try {
        const data = { 
          ...datos, 
          HourTourID: Number(hourTourId)
        };

        let response;
        if (editing && pricTourId) {
          response = await apiInstance.put('/tours/prices/' + pricTourId, data);
        } else {
          response = await apiInstance.post('/tours/prices', data);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el/los precio/s.');
          if (tourId && dateTourId && hourTourId) {
            navigate(`/tours/${tourId}/dates/${dateTourId}/hours/${hourTourId}/prices`);
          }
        }
      } catch (error) {
        console.error("Error saving price:", error);
        messageApi.error("Failed to save price");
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
        { title: 'Precio' },
        { title: (editing ? 'Editar' : 'Agregar') + ' Precio' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={<>{editing ? 'Editar' : 'Agregar'} Precio</>}>
            <Row style={{ paddingBottom: 12 }}>
              <Col md={24} lg={8} style={{ paddingTop: 12 }}>
                <OTInput placeholder='Nombre Precio: Niños 7 - 12 años' value={datos['PricTourName']}
                  name={'PricTourName'} onChange={handleChange}
                />
              </Col>
              <Col md={24} lg={8} style={{ paddingTop: 12, paddingLeft: 12 }}>
                <OTInput placeholder='Precio' value={datos['PricTour']}
                  name={'PricTour'} onChange={handleChange}
                />
              </Col>
              <Col md={24} lg={8} style={{ paddingTop: 12, paddingLeft: 12 }}>
                <Switch checked={datos.PricTourReference}
                  onChange={v => setDatos({ ...datos, PricTourReference: v })}
                /><span style={{ fontSize: 16, marginLeft: 10 }}>Precio Referencia</span>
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

export default PriceForm;