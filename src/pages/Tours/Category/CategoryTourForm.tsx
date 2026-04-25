import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import { apiInstance, getCategoryTourById } from '../../../providers/apis.providers';
import Title from 'antd/lib/typography/Title';
import OTCategorySelector from '../../../components/Selectors/OTCategorySelector';

interface CategoryTourData {
  CateID?: number;
  TourID?: number; // This will be set from `tourId` param
}

const CategoryTourForm = ({ editing = false }: { editing?: boolean }) => {
  const { cateTourId, tourId } = useParams<{ cateTourId?: string; tourId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<CategoryTourData>({ TourID: tourId ? Number(tourId) : undefined });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (editing && cateTourId) {
        try {
          const ct = await getCategoryTourById(Number(cateTourId));
          setDatos({ ...ct, TourID: tourId ? Number(tourId) : ct.TourID });
        } catch (error) {
          console.error("Error loading category tour data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, cateTourId, tourId]);

  const handleChangeAntd = (n: string, v: number | undefined) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.CateID !== undefined && datos.CateID.toString().length > 0) {

      setLoading(true);

      try {
        const data = { ...datos, TourID: tourId ? Number(tourId) : datos.TourID };

        let response;
        if (editing && cateTourId) {
          response = await apiInstance.put('/tours/categories/' + cateTourId, data);
        } else {
          response = await apiInstance.post('/tours/categories', data);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la categoria.');
          if (tourId) {
            navigate(`/tours/${tourId}/settings`);
          }
        }
      } catch (error) {
        console.error("Error saving category tour:", error);
        messageApi.error("Failed to save category");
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
        { title: 'Categorias' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={<Row>
            <Col md={12}>
              <Title style={{ fontSize: 18 }}>{editing ? 'Editar' : 'Agregar'} Categoria</Title>
            </Col>
          </Row>
          }>
            <Row style={{ paddingBottom: 12 }}>
              <Col md={24} lg={12} style={{ paddingTop: 12, paddingRight: 10 }}>
                {loading
                  ? null
                  : <OTCategorySelector value={datos['CateID']} onChange={v => handleChangeAntd('CateID', v)} style={{ width: '100%' }} />
                }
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

export default CategoryTourForm;