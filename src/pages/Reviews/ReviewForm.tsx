import { SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, DatePicker, InputNumber, Row, Switch } from 'antd';
import TextArea from 'antd/lib/input/TextArea';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import OTInput from '../../components/OTInput';
import OTTourSelector from '../../components/Selectors/OTTourSelector';
import { dayjsFormatOnlyDate } from '../../constants/dates';
import { createReview, getReviewById, updateReviewById } from '../../providers/reviews.providers';
import { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

interface ReviewData {
  ReviTourName?: string;
  ReviTourApproved?: boolean;
  ReviTourDate?: Dayjs;
  ReviTourEmail?: string;
  ReviTourMark?: number;
  TourID?: number;
  ReviTourText?: string;
}

const ReviewForm = ({ editing = false }: { editing?: boolean }) => {
  const { reviTourId } = useParams<{ reviTourId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
  const [datos, setDatos] = useState<ReviewData>({ ReviTourDate: dayjs(), ReviTourApproved: true });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (editing && reviTourId) {
        try {
          const review = await getReviewById(reviTourId);
          setDatos({ ...review, ReviTourDate: dayjs(review.ReviTourDate) });
        } catch (error) {
          console.error("Error loading review:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [editing, reviTourId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: string | number | boolean | Dayjs | undefined) => setDatos({ ...datos, [n]: v });

  const sendForm = async () => {
    if (datos.ReviTourName && datos.ReviTourName.length > 0 && datos.TourID !== undefined) {

      setLoading(true);

      try {
        const data = { 
          ...datos,
          ReviTourDate: datos.ReviTourDate?.toISOString()
        };

        let response;
        if (editing && reviTourId) {
          response = await updateReviewById(reviTourId, data);
        } else {
          response = await createReview(data);
        }

        // Type assertion for response data
        const responseData = response as { success?: boolean };

        if (responseData.success) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' la review.');
          navigate('/reviews');
        }
      } catch (error) {
        console.error("Error saving review:", error);
        messageApi.error("Failed to save review");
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
        { title: 'Review' },
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Review'}>
            <Row>
              <Col lg={12} style={{ paddingRight: 5 }}>
                <OTInput name={'ReviTourName'}
                  onChange={handleChange}
                  value={datos['ReviTourName']}
                  placeholder={'Nombre Completo'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 5 }}>
                <OTInput name={'ReviTourEmail'}
                  onChange={handleChange}
                  value={datos['ReviTourEmail']}
                  placeholder={'Correo Electrónico'} style={{ marginBottom: 10 }}
                />
              </Col>
              <Col lg={12} style={{ paddingRight: 5 }}>
                <InputNumber name={'ReviTourMark'}
                  onChange={v => handleChangeAntd('ReviTourMark', v !== null ? v : undefined)}
                  min={0} max={10}
                  value={datos['ReviTourMark']}
                  placeholder={'Puntuación'} style={{ marginBottom: 10, width: '100%' }}
                />
              </Col>
              <Col lg={12} style={{ paddingLeft: 5 }}>
                {!loading ? <OTTourSelector value={datos['TourID']} onChange={v => handleChangeAntd('TourID', v)} style={{ width: '100%' }} /> : null}
              </Col>
              <Col md={12} style={{ paddingRight: 5 }}>
                <Switch checked={datos.ReviTourApproved} id={"ReviTourApproved"}
                  onChange={v => handleChangeAntd('ReviTourApproved', v)}
                /><label htmlFor={"ReviTourApproved"} style={{ fontSize: 16, marginLeft: 10 }}>Aprobar</label>
              </Col>
              <Col lg={12} style={{ paddingLeft: 5 }}>
                <DatePicker value={datos.ReviTourDate} style={{ width: '100%' }}
                  format={dayjsFormatOnlyDate} onChange={v => handleChangeAntd('ReviTourDate', v)}
                />
              </Col>
              <Col lg={24}>
                <TextArea name={'ReviTourText'} rows={4}
                  onChange={handleChange}
                  value={datos['ReviTourText']}
                  placeholder={'Descripción'} style={{ marginBottom: 10, marginTop: 10 }}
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

export default ReviewForm;