import { Button, Card, Col, DatePicker, Input, Row } from "antd";
import { useEffect, useState } from "react";
import { FileExcelOutlined } from "@ant-design/icons";
import dayjs, { Dayjs } from "dayjs";
import { dayjsFormatOnlyDate, dayjsFormatMySQLDate } from "../../constants/dates";
import { createOrderExportOfProvider } from "../../providers/exports.providers";
import { downloadFileFromBase64 } from "../../helpers/files";
import ModalTextConfirmation from "../../components/ModalTextConfirmation";
import OTTourTypeSelector, { Tour } from "../../components/Selectors/OTTourTypeSelector";
import type { RangePickerProps } from 'antd/es/date-picker';
import OTSelect from "../../components/common/OTSelect";

const OrdersExportProvider = () => {
  const [startDate, setStartDate] = useState<Dayjs>(dayjs().startOf('month'));
  const [endDate, setEndDate] = useState<Dayjs>(dayjs().endOf('month'));

  const [fileName, setFileName] = useState<string>('Cargando Nombre...');

  const [showConfirmation, setShowConfirmation] = useState<boolean>(false);

  const [tourType, setTourType] = useState<number>(Tour.Types.FREETOUR);

  const [showed, setShowed] = useState<number>(1);

  useEffect(() => {
    setFileName('Export_' + dayjs(startDate).format(dayjsFormatMySQLDate) + '_' + dayjs(endDate).format(dayjsFormatMySQLDate));
  }, [startDate, endDate]);

  const handleDatesChange: RangePickerProps['onChange'] = (dates) => {
    if (dates && dates[0] && dates[1]) {
      setStartDate(dates[0]);
      setEndDate(dates[1]);
    }
  };

  const handleSubmit = async () => {
    try {
      const base64 = await createOrderExportOfProvider(
        dayjs(startDate).format(dayjsFormatMySQLDate),
        dayjs(endDate).format(dayjsFormatMySQLDate),
        tourType.toString(),
        showed === 1,
      );

      downloadFileFromBase64(base64, fileName + '.xlsx');
    } catch (error) {
      console.error("Error exporting provider orders:", error);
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
            <DatePicker.RangePicker
              value={[dayjs(startDate), dayjs(endDate)]}
              onChange={handleDatesChange}
              style={{ width: "100%" }}
              format={dayjsFormatOnlyDate}
            />
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTTourTypeSelector style={{ width: "100%" }}
              value={tourType} onChange={setTourType}
            />
          </Col>
          <Col span={24} style={{ marginBottom: 10 }}>
            <OTSelect value={showed} style={{ width: '100%' }}
              onChange={v => setShowed(v)}
            >
              <OTSelect.Option value={0} key={'showed-0'}>No Showed</OTSelect.Option>
              <OTSelect.Option value={1} key={'showed-1'}>Showed</OTSelect.Option>
            </OTSelect>
          </Col>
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
              onClick={handleSubmit}
            >Exportar Excel</Button>
          </Col>
        </Row>
      </Card>
    </>
  );
};

export default OrdersExportProvider;