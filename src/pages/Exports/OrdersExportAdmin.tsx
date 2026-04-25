import { Button, Card, Col, DatePicker, Input, Row, Switch } from "antd";
import { useEffect, useState, useContext } from "react";
import { FileExcelOutlined } from "@ant-design/icons";
import { PaymentMethods, PaymentMethodsTexts, PaymentStatus, PaymentStatusTexts } from "../../constants/payments";
import { dayjsFormatOnlyDate, dayjsFormatMySQLDate } from "../../constants/dates";
import { createOrderExport } from "../../providers/exports.providers";
import { downloadFileFromBase64 } from "../../helpers/files";
import ModalTextConfirmation from "../../components/ModalTextConfirmation";
import { getProviders } from "../../providers/apis.providers";
import { Tour } from "../../components/Selectors/OTTourTypeSelector";
import type { RangePickerProps } from 'antd/es/date-picker';
import type { Dayjs } from "dayjs";
import dayjs from "dayjs";
import OTSelect from "../../components/common/OTSelect";
import { UserContext } from "../../context/UserContext.context";
import { Role } from "../../constants/roles";

interface Provider {
  ProvID: number;
  ProvName: string;
}

const OrdersExportAdmin = () => {
  const userContext = useContext(UserContext);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  
  const [startDate, setStartDate] = useState<Dayjs>(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState<Dayjs>(dayjs().endOf('month'));

  const [alreadyInvoiced, setAlreadyInvoiced] = useState<number[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<number[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<number[]>([]);

  const [markAsInvoiced, setMarkAsInvoiced] = useState<boolean>(false);
  const [invoiceNumber, setInvoiceNumber] = useState<string>('');

  const [fileName, setFileName] = useState<string>('Cargando Nombre...');

  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);

  const [providers, setProviders] = useState<Provider[]>([]);
  const [providersSelecteds, setProvidersSelecteds] = useState<number[]>([]);

  const [tourType, setTourType] = useState<number | null>(null);

  const [showed, setShowed] = useState<number>(1);

  const [byContentOrder, setByContentOrder] = useState<number>(1);

  // Set initial state based on user role after component mounts
  useEffect(() => {
    if (userContext) {
      const adminStatus = userContext.user?.roleId === Role.ADMIN;
      setIsAdmin(adminStatus);
      
      // Set initial filter values based on role
      setAlreadyInvoiced(adminStatus ? [] : [0]);
      setPaymentStatus(adminStatus ? [] : [PaymentStatus.PAYED_AND_CONFIRMED]);
      setPaymentMethods(adminStatus ? [] : 
        [PaymentMethods.FREE_METHOD, PaymentMethods.PAYPAL_METHOD, PaymentMethods.STRIPE_METHOD, PaymentMethods.PAYCOMET_METHOD]);
      setProvidersSelecteds(adminStatus ? [] : []);
    }
  }, [userContext]);

  useEffect(() => {
    setFileName('Export_' + dayjs(startDate).format(dayjsFormatMySQLDate) + '_' + dayjs(endDate).format(dayjsFormatMySQLDate));
  }, [startDate, endDate]);

  useEffect(() => {
    const loadProviderData = async () => {
      try {
        const p = await getProviders();
        setProviders(p);
        // Only set default provider if not admin (for non-admin users, provider is required)
        if (p.length > 0 && !isAdmin) {
          setProvidersSelecteds([p[0].ProvID]);
        }
      } catch (error) {
        console.error("Error loading providers:", error);
      }
    };
    loadProviderData();
  }, [isAdmin]);

  const handleDatesChange: RangePickerProps['onChange'] = (dates) => {
    if (dates && dates[0] && dates[1]) {
      setStartDate(dates[0]);
      setEndDate(dates[1]);
    }
  };

  const handleStartSubmit = async () => {
    if (alreadyInvoiced.includes(1) && markAsInvoiced)
      setShowConfirmation(true);
    else
      handleSubmit();
  };

  const handleSubmit = async () => {
    try {
      // For admin users, if no filters are selected, send empty arrays
      // For non-admin users, ensure required filters are provided
      const effectivePaymentMethods = isAdmin && paymentMethods.length === 0 ? [] : paymentMethods;
      const effectivePaymentStatus = isAdmin && paymentStatus.length === 0 ? [] : paymentStatus;
      const effectiveAlreadyInvoiced = isAdmin && alreadyInvoiced.length === 0 ? [] : alreadyInvoiced;
      const effectiveProviders = isAdmin && providersSelecteds.length === 0 ? [] : providersSelecteds;
      
      // For admin users, allow tourType to be optional
      const effectiveTourType = tourType !== null ? tourType.toString() : undefined;

      const base64 = await createOrderExport(
        dayjs(startDate).format(dayjsFormatMySQLDate),
        dayjs(endDate).format(dayjsFormatMySQLDate),
        effectiveTourType,
        effectivePaymentMethods.map(pm => pm.toString()),
        effectivePaymentStatus.map(ps => ps.toString()),
        effectiveProviders.map(p => p.toString()),
        effectiveAlreadyInvoiced,
        markAsInvoiced,
        invoiceNumber,
        showed === 1,
        byContentOrder === 1
      );

      downloadFileFromBase64(base64, fileName + '.xlsx');
    } catch (error) {
      console.error("Error exporting orders:", error);
    }
  };

  return (
    <>
      {showConfirmation
        ? <ModalTextConfirmation
          onClose={() => setShowConfirmation(false)}
          onConfirm={handleSubmit}
        /> : null
      }
      <Card title="Exportar ventas por tour">
        <Row>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect value={byContentOrder} style={{ width: '100%' }}
              onChange={v => setByContentOrder(v)}
            >
              <OTSelect.Option value={1} key={'bCO-1'}>Fecha Contenido Reserva</OTSelect.Option>
              <OTSelect.Option value={0} key={'bCO-0 '}>Fecha de Reserva</OTSelect.Option>
            </OTSelect>
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <DatePicker.RangePicker
              value={[startDate, endDate]}
              onChange={handleDatesChange}
              style={{ width: "100%" }}
              format={dayjsFormatOnlyDate}
            />
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect 
              style={{ width: "100%" }}
              value={tourType ?? undefined} 
              onChange={(value) => setTourType(value)}
              placeholder="Todos los tipos"
            >
              <OTSelect.Option value={undefined} key={'tT-all'}>Todos los tipos</OTSelect.Option>
              <OTSelect.Option value={Tour.Types.FREETOUR} key={'tT-' + Tour.Types.FREETOUR}>{Tour.TypesText[Tour.Types.FREETOUR]}</OTSelect.Option>
              <OTSelect.Option value={Tour.Types.GENERIC_PAID} key={'tT-' + Tour.Types.GENERIC_PAID}>{Tour.TypesText[Tour.Types.GENERIC_PAID]}</OTSelect.Option>
            </OTSelect>
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect value={showed} style={{ width: '100%' }}
              onChange={v => setShowed(v)}
            >
              <OTSelect.Option value={0} key={'showed-0'}>No Showed</OTSelect.Option>
              <OTSelect.Option value={1} key={'showed-1 '}>Showed</OTSelect.Option>
            </OTSelect>
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect value={alreadyInvoiced} style={{ width: '100%' }}
              onChange={v => setAlreadyInvoiced(v)}
              mode="multiple"
            >
              <OTSelect.Option value={1} key={'aI-1'}>Ya Facturada</OTSelect.Option>
              <OTSelect.Option value={0} key={'aI-0 '}>No Facturada</OTSelect.Option>
            </OTSelect>
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect value={paymentStatus} style={{ width: '100%' }}
              mode="multiple"
              onChange={v => setPaymentStatus(v)}>
              {Object.values(PaymentStatus).map((pS) =>
                <OTSelect.Option value={parseInt(pS.toString())} key={'pS-' + pS}>{PaymentStatusTexts[pS]}</OTSelect.Option>
              )}
            </OTSelect>
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect value={paymentMethods} style={{ width: '100%' }}
              mode="multiple"
              onChange={v => setPaymentMethods(v)}>
              {Object.values(PaymentMethods).map((pM) =>
                <OTSelect.Option value={parseInt(pM.toString())} key={'pM-' + pM}>{PaymentMethodsTexts[pM]}</OTSelect.Option>
              )}
            </OTSelect>
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect value={providersSelecteds}
              style={{ width: '100%' }}
              mode="multiple"
              onChange={v => setProvidersSelecteds(v)}>
              {providers.map((prov) =>
                <OTSelect.Option value={prov.ProvID} key={'prov-' + prov.ProvID}>{prov.ProvName}</OTSelect.Option>
              )}
            </OTSelect>
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <Switch checked={markAsInvoiced} id={"markAsInvoiced"}
              onChange={v => setMarkAsInvoiced(v)}
            /><label htmlFor={"markAsInvoiced"} style={{ fontSize: 15, marginLeft: 5 }}>Marcar Como Facturada</label>
          </Col>
          {markAsInvoiced
            ? <Col span={24} style={{ marginBottom: 10 }}>
              <Input style={{ width: "100%" }}
                placeholder="Num Factura"
                value={invoiceNumber} name="invoiceNumber"
                onChange={e => setInvoiceNumber(e.target.value)}
                autoComplete="off"
              />
            </Col>
            : <></>
          }
          <Col span={24} style={{ marginBottom: 10 }}>
            <Input style={{ width: "100%" }}
              placeholder="Nombre Archivo"
              value={fileName} name="fileName"
              onChange={e => setFileName(e.target.value)}
              suffix='.xlsx'
            />
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <Button type="primary" style={{ float: "right" }}
              icon={<FileExcelOutlined />}
              onClick={handleStartSubmit}
            >Exportar Excel</Button>
          </Col>
        </Row>
      </Card>
    </>
  );
};

export default OrdersExportAdmin;