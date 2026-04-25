import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import { apiInstance, getCategoryById } from '../../providers/apis.providers';

interface CategoryData {
  CateName?: string;
}

const CategoryForm = ({ editing = false }: { editing?: boolean }) => {
  const { cateId } = useParams<{ cateId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<CategoryData>({});
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });

  useEffect(() => {
    const cargarData = async () => {
      if (editing && cateId) {
        try {
          const c = await getCategoryById(parseInt(cateId, 10));
          setDatos({ ...c });
        } catch (error) {
          console.error("Error loading category:", error);
        }
      }
    };
    cargarData();
  }, [editing, cateId]);

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (datos.CateName && datos.CateName.length > 0) {

      setLoading(true);

      try {
        let response;
        const data: Record<string, unknown> = { ...datos }; // Using Record<string, unknown> instead of 'any'

        if (editing && cateId) {
          response = await apiInstance.put('/categories/' + parseInt(cateId, 10), data);
        } else {
          response = await apiInstance.post('/categories', data);
        }

        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el provedor.');
          navigate('/categories');
        }
      } catch (error) {
        console.error("Error saving category:", error);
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
        ...(editing ? [{ title: datos.CateName }] : []),
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={`${editing ? 'Editar' : 'Agregar'} Categoria`}>
            <form onSubmit={sendForm}>
              <OTInput name={'CateName'}
                onChange={handleChange}
                value={datos['CateName']}
                placeholder={'Nombre'} style={{ marginBottom: 10 }}
              />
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

export default CategoryForm;