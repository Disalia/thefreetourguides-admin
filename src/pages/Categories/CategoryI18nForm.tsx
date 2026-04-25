import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import OTLocaleSelector from '../../components/Selectors/OTLocaleSelector';
import { apiInstance, getCategoryById, getCategoryTranslationById } from '../../providers/apis.providers';

interface CategoryTranslationData {
  CateTranName?: string;
  LocaID?: number;
}

const CategoryI18nForm = ({ editing = false }: { editing?: boolean }) => {
  const { cateId, cateTranId } = useParams<{ cateId?: string; cateTranId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();

  const [datos, setDatos] = useState<CategoryTranslationData>({ CateTranName: '' });
  const [loading, setLoading] = useState<boolean>(true);
  const [nombreCategoria, setNombreCategoria] = useState<string>('Cargando...');

  useEffect(() => {
    const cargarData = async () => {
      if (cateId) {
        try {
          const { CateName: cN } = await getCategoryById(parseInt(cateId, 10));
          setNombreCategoria(cN);

          if (editing && cateTranId) {
            const ct = await getCategoryTranslationById(parseInt(cateTranId!, 10));
            setDatos({ ...ct });
          }
        } catch (error) {
          console.error("Error loading category translation data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, cateId, cateTranId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: unknown) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.CateTranName && datos.CateTranName.length > 0 && datos.LocaID !== undefined) {

      setLoading(true);

      try {
        let response;
        const data: Record<string, unknown> = { ...datos, CateID: parseInt(cateId!, 10) }; // Using Record<string, unknown> instead of 'any'

        if (editing && cateTranId) {
          response = await apiInstance.put('/categories/i18n/' + parseInt(cateTranId!, 10), data);
        } else {
          response = await apiInstance.post('/categories/i18n/', data);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la traducción al categoria.');
          if (cateId) {
            navigate(`/categories/${cateId}/i18n`);
          }
        }
      } catch (error) {
        console.error("Error saving category translation:", error);
        messageApi.error("Failed to save category translation");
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
        { title: nombreCategoria },
        { title: 'Traducciones' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Traducción ' + nombreCategoria}>
            <Row>
              <Col lg={12} style={{ paddingRight: 10 }}>
                <OTInput name={'CateTranName'}
                  onChange={handleChange}
                  value={datos['CateTranName']}
                  placeholder={'Traducción'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 10 }}>
                {!loading ? <OTLocaleSelector
                  value={datos['LocaID']} onChange={v => handleChangeAntd('LocaID', v)}
                  style={{ width: '100%' }} />
                  : null}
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

export default CategoryI18nForm;