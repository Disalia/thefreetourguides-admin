import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../../components/OTInput';
import OTInputFile from '../../../components/OTInputFile';
import { fileToBase64, toUrlFile } from '../../../helpers/files';
import { apiInstance, getGalleryTourById } from '../../../providers/apis.providers';
import { cleanExtension } from '../../../utils/files.utils';

interface GalleryData {
  GallTourOrder?: number;
  GallTourTitle?: string;
  GallTourPhoto?: string;
}

interface Archivos {
  main: File | null;
}

const GalleryForm = ({ editing = false }: { editing?: boolean }) => {
  const { tourId, gallTourId } = useParams<{ tourId?: string; gallTourId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<GalleryData>({ GallTourOrder: 0 }); // Initialize with number
  const [loading, setLoading] = useState<boolean>(true);
  const [archivos, setArchivos] = useState<Archivos>({
    main: null,
  });

  useEffect(() => {
    const cargarData = async () => {
      if (editing && gallTourId) {
        try {
          const gallTour = await getGalleryTourById(Number(gallTourId));
          setDatos({ ...gallTour });
        } catch (error) {
          console.error("Error loading gallery data:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, tourId, gallTourId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeImage = (n: string, f: File | null) => setArchivos({ ...archivos, [n]: f });

  const sendForm = async () => {
    if (datos.GallTourOrder !== undefined && datos.GallTourOrder.toString().length > 0 && (editing || archivos.main != null)) {

      setLoading(true);

      try {
        const data = { 
          ...datos, 
          TourID: tourId ? Number(tourId) : undefined, 
          GallTourOrder: Number(datos.GallTourOrder) || 0,
        };

        // Create a copy of data for file upload
        const fileData: Record<string, unknown> = { ...data };
        
        if (archivos.main != null) {
          fileData.main = await fileToBase64(archivos.main);
          fileData.mainExt = archivos.main ? cleanExtension(archivos.main) : '';
        }

        let response;
        if (editing && gallTourId) {
          response = await apiInstance.put('/tours/gallery/' + gallTourId, fileData);
        } else {
          response = await apiInstance.post('/tours/gallery', fileData);
        }
        const responseData = response.data;

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la imagen.');
          if (tourId) {
            navigate(`/tours/${tourId}/settings`);
          }
        }
      } catch (error) {
        console.error("Error saving gallery image:", error);
        messageApi.error("Failed to save gallery image");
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
        { title: 'Galeria' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Galeria'}>
            <OTInput name={'GallTourOrder'}
              onChange={handleChange}
              value={datos['GallTourOrder']?.toString()} // Convert to string for input
              placeholder={'Orden'} style={{ marginBottom: 10 }}
            />
            <OTInput name={'GallTourTitle'}
              onChange={handleChange}
              value={datos['GallTourTitle']}
              placeholder={'Título imagen (opcional)'} style={{ marginBottom: 10 }}
            />
            <OTInputFile onChange={f => handleChangeImage('main', f)}
              title={'Imagen'}
              previewUrl={datos['GallTourPhoto'] ? toUrlFile(datos['GallTourPhoto']) : false}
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

export default GalleryForm;