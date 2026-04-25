import { EuroOutlined, PercentageOutlined, SaveOutlined } from '@ant-design/icons';
import { App, Breadcrumb, Button, Card, Col, DatePicker, Input, Row, Switch } from 'antd';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs'; // Import dayjs
import OTInput from '../../components/OTInput';
import OTAffiliateSelector from '../../components/Selectors/OTAffiliateSelector';
import { dayjsFormatFullDate } from '../../constants/dates';
import { createCoupon, getCouponById, updateCouponById } from '../../providers/coupons.providers';

interface CouponData {
  CoupIsAffiliate?: boolean;
  CoupExpires?: dayjs.Dayjs; // Change to dayjs.Dayjs
  CoupOneUse?: boolean;
  genCode?: boolean;
  CoupCode?: string;
  CoupName?: string;
  CoupDiscount?: number;
  AffiID?: number;
}

const CouponForm = ({ editing = false }: { editing?: boolean }) => {
  const { coupId } = useParams<{ coupId?: string }>();
  const navigate = useNavigate();
  const { message: messageApi } = App.useApp();
    const [datos, setDatos] = useState<CouponData>({
    CoupIsAffiliate: true, 
    CoupExpires: dayjs().add(10, 'year'), // Set expiration date to 10 years from now
    CoupOneUse: true, 
    genCode: false, 
    CoupCode: '', 
    CoupName: '', 
    CoupDiscount: 0
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      setLoading(true);
      if (editing && coupId) {
        try {
          const p = await getCouponById(coupId);
          setDatos({ 
            ...p, 
            CoupExpires: p.CoupExpires ? dayjs(p.CoupExpires) : undefined, 
            genCode: false 
          });
        } catch (error) {
          console.error("Error loading coupon:", error);
        }
      }
      setLoading(false);
    };
    cargarData();
  }, [coupId, editing]);

  useEffect(() => {
    if (datos.CoupCode) {
      setDatos(d => ({ ...d, CoupCode: d.CoupCode!.substr(0, 12).toUpperCase() }));
    }
  }, [datos.CoupCode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });
  const handleChangeAntd = (n: string, v: unknown) => setDatos({ ...datos, [n]: v });

  const sendForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((datos.CoupName && datos.CoupName.length > 0) || (datos.CoupDiscount !== undefined && datos.CoupDiscount >= 0)) {

      setLoading(true);

      try {
        const data: Record<string, unknown> = { ...datos }; // Using Record<string, unknown> instead of 'any'
        // Convert dayjs object to MySQL timestamp format
        data.CoupExpires = datos.CoupExpires ? datos.CoupExpires.format('YYYY-MM-DD HH:mm:ss') : null;

        if (!data.CoupIsAffiliate) {
          delete data.AffiID;
        }

        let response;
        if (editing && coupId) {
          response = await updateCouponById(coupId, data);
        } else {
          response = await createCoupon(data);
        }

        const responseData = response; // Assuming response is already the data object

        if (responseData) {
          messageApi.success('Se ha ' + (editing ? 'editado' : 'agregado') + ' el cupon.');
          navigate('/coupons');
        }
      } catch (error) {
        console.error("Error saving coupon:", error);
        messageApi.error("Failed to save coupon");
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
        { title: 'Cupones' },
        ...(editing ? [{ title: datos.CoupName }] : []),
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Card title={(editing ? 'Editar' : 'Agregar') + ' Cupon'}>
            <form onSubmit={sendForm}>
              <Row>
                <Col md={24} lg={12} style={{ paddingRight: 5, marginBottom: 10 }}>
                  <OTInput name={'CoupName'}
                    onChange={handleChange}
                    value={datos['CoupName']}
                    placeholder={'Nombre Interno'}
                  />
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5, marginBottom: 10 }}>
                  <OTInput name={'CoupDiscount'}
                    onChange={handleChange}
                    value={datos['CoupDiscount']?.toString()} // Convert to string for input
                    placeholder={'Descuento (sin %)'}
                    prefix={<EuroOutlined />} suffix={<PercentageOutlined />}
                  />
                </Col>
                <Col md={24} lg={12} style={{ paddingRight: 5, marginBottom: 10 }}>
                  <Input name={'CoupCode'} value={datos['CoupCode']} onChange={handleChange}
                    placeholder={"Código Cupon (max: 12)"} disabled={datos['genCode']} />
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5, marginBottom: 10 }}>
                  <Switch checked={datos['genCode']} id={"genCode"}
                    onChange={v => handleChangeAntd('genCode', v)}
                  /><label htmlFor={"genCode"} style={{ fontSize: 16, marginLeft: 10 }}>Generar Código</label>
                </Col>
                <Col md={24} lg={12} style={{ paddingRight: 5, marginBottom: 10 }}>
                  <Switch checked={datos['CoupIsAffiliate']} id={"CoupIsAffiliate"}
                    onChange={v => handleChangeAntd('CoupIsAffiliate', v)}
                  /><label htmlFor={"CoupIsAffiliate"} style={{ fontSize: 16, marginLeft: 10 }}>Tiene Afiliado</label>
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5, marginBottom: 10 }}>
                  {!loading && datos.CoupIsAffiliate ?
                    <OTAffiliateSelector onChange={v => handleChangeAntd('AffiID', v)}
                      style={{ width: '100%' }} value={datos["AffiID"]}
                    />
                    : null
                  }
                </Col>
                <Col md={24} lg={12} style={{ paddingRight: 5, marginBottom: 10 }}>
                  <DatePicker format={dayjsFormatFullDate} showTime style={{ width: '100%' }}
                    value={datos['CoupExpires']} onChange={v => handleChangeAntd('CoupExpires', v)}
                  />
                </Col>
                <Col md={24} lg={12} style={{ paddingLeft: 5, marginBottom: 10 }}>
                  <Switch checked={datos['CoupOneUse']} id={"CoupOneUse"}
                    onChange={v => handleChangeAntd('CoupOneUse', v)}
                  /><label htmlFor={"CoupOneUse"} style={{ fontSize: 16, marginLeft: 10 }}>Solo Uso</label>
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

export default CouponForm;