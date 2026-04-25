import { PlusCircleOutlined } from "@ant-design/icons";
import { Button, Col, Input, Modal, Row, Spin, Table } from "antd";
import { useState, useEffect } from 'react';
import OTSelect from "../../../components/common/OTSelect";
import OTTourSelector from "../../../components/Selectors/OTTourSelector";
import { formatOnlyDate } from "../../../constants/dates";
import { getDateTours, getTourById } from "../../../providers/apis.providers";
import { getHourTours, type GetHourTours } from "../../../providers/hourTours.providers";
import { getPriceTours } from "../../../providers/priceTours.providers";
import { mySQLToFormat } from "../../../utils/dates.utils";
import OTTableActions from "../../../components/OTTableActions";
import type { ContentOrder } from "./types";
import type { PriceTour as ApiPriceTour } from "../../../types/api.types";
import type { Tour } from "../../../types/api.types";
import { generateNanoId } from "../../../utils/generateNanoId.utils";

interface DateTour {
  DateTourID: number;
  DateTour: string;
}
interface HourTour extends GetHourTours {
  // Additional properties that might be added by API calls
  HourTourTime?: string;
  HourTourMaxPeople?: number;
  HourTourEnabled?: boolean;
}

// Create a merged interface for PriceTour that includes both API properties and component-specific ones
interface PriceTour extends Omit<ApiPriceTour, 'PricTour'> {
  PricTourID: number;
  PricTourName: string;
  PricTour: string | number; // Can be string from API or number in component
  PricTourReference: boolean;
  HourTourID: number;
  // Component-specific optional properties
  TourID?: number;
  PricTourMinPeople?: number;
  PricTourMaxPeople?: number;
  PricTourPrice?: number;
  PricTourEnabled?: boolean;
}

const OrderContent = ({ contentsOrder, setContentsOrder }: { contentsOrder: ContentOrder[]; setContentsOrder: React.Dispatch<React.SetStateAction<ContentOrder[]>> }) => {
  const [showModal, setShowModal] = useState<boolean>(false);
  const [editing, setEditing] = useState<boolean>(false);
  const [actionCO, setActionCO] = useState<ContentOrder>({});

  const handleOpenAdd = () => {
    setActionCO({});
    setShowModal(true);
    setEditing(false);
  };

  const handleOpenEdit = (cO: ContentOrder = {}) => {
    setActionCO(cO);
    setShowModal(true);
    setEditing(true);
  };

  const handleSaveContentOrder = (cO: ContentOrder) => {
    const newContentsOrder = [...contentsOrder];

    if (!editing)
      newContentsOrder.push(cO);
    else {
      const index = newContentsOrder.findIndex(c => c.id == cO.id);
      newContentsOrder[index] = cO;
    }

    setContentsOrder(newContentsOrder);
  };

  return (
    <>
      <ModalOrderContentForm
        contentOrder={actionCO}
        onOk={handleSaveContentOrder}
        onClose={() => setShowModal(false)}
        editing={editing}
        show={showModal}
      />
      <Row>
        <Col md={24} style={{ marginBottom: 12 }}>
          <Button type="primary" onClick={() => handleOpenAdd()}
            icon={<PlusCircleOutlined />}
            style={{ float: 'right' }}
          >Agregar Contenido</Button>
        </Col>
        <Col md={24}>
          <Table rowKey={'id'} columns={[
            { title: "Tour", render: (cO: ContentOrder) => <>{typeof cO.TourName === 'string' ? cO.TourName : ''} - {typeof cO.PricTourName === 'string' ? cO.PricTourName : ''}</> },
            { title: "Fecha", render: (cO: ContentOrder) => typeof cO.DateTour === 'string' ? mySQLToFormat(cO.DateTour, formatOnlyDate) : '' },
            { title: "Hora", render: (cO: ContentOrder) => typeof cO.HourTour === 'string' ? cO.HourTour.substring(11, 16) : cO.HourTour },
            { title: "Precio", render: (cO: ContentOrder) => <>{typeof cO.PricTour === 'number' ? cO.PricTour : 0}€</> },
            { title: "Cantidad", render: (cO: ContentOrder) => cO.ContOrdeUnits },
            { title: "Total", render: (cO: ContentOrder) => <>{((typeof cO.PricTour === 'number' ? cO.PricTour : 0) * (Number(cO.ContOrdeUnits) || 0)).toFixed(2)}€</> },
            {
              title: "Acciones", render: (cO: ContentOrder) => <OTTableActions
                onEdit={() => handleOpenEdit(cO)}
                onDelete={() => setContentsOrder(contentsOrder.filter(co => co.id != cO.id))}
              />
            }
          ]} dataSource={contentsOrder} footer={() =>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <span>Total: {contentsOrder.reduce((total, co) => total + ((typeof co.PricTour === 'number' ? co.PricTour : 0) * (Number(co.ContOrdeUnits) || 0)), 0).toFixed(2)}€</span>
            </div>
          } />
        </Col>
      </Row>
    </>
  );
};

interface ModalOrderContentFormProps {
  contentOrder?: ContentOrder;
  onOk: (contentOrder: ContentOrder) => void;
  onClose: () => void;
  editing?: boolean;
  show: boolean;
}

const ModalOrderContentForm = ({ contentOrder: cO = {}, onOk, onClose, editing = false, show }: ModalOrderContentFormProps) => {
  const [contentOrder, setContentOrder] = useState<ContentOrder>({});
  const [loading, setLoading] = useState<boolean>(true);

  const [tourId, setTourId] = useState<number | undefined>(undefined);

  const [dates, setDates] = useState<DateTour[]>([]);
  const [dateId, setDateId] = useState<number>(-1);

  const [hours, setHours] = useState<HourTour[]>([]);
  const [hourId, setHourId] = useState<number>(-1);

  const [prices, setPrices] = useState<PriceTour[]>([]);
  const [pricId, setPricId] = useState<number>(-1);

  useEffect(() => {
    if (show) {
      setLoading(true);
      setContentOrder(cO);
      setTourId(typeof cO.TourID === 'number' ? cO.TourID : undefined);
      setLoading(false);
    }
  }, [cO, show]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setContentOrder({ ...contentOrder, [e.target.name]: e.target.value });

  useEffect(() => {
    const cargarData = async () => {
      if (tourId !== undefined && !loading) {
        try {
          const d = await getDateTours(tourId);
          const thereIsNoDefault = editing ? d.findIndex((date: DateTour) => date.DateTourID == contentOrder.DateTourID) == -1 : true;
          if (thereIsNoDefault && d.length > 0) setDateId(d[0].DateTourID);
          else setDateId(typeof contentOrder.DateTourID === 'number' ? contentOrder.DateTourID : -1);
          setDates(d);
        } catch (error) {
          console.error("Error loading dates:", error);
        }
      }
    };
    cargarData();
  }, [tourId, contentOrder.DateTourID, editing, loading]);

  useEffect(() => {
    const cargarData = async () => {
      if (dateId != -1 && !loading) {
        try {
          const h = await getHourTours(dateId.toString());
          // Transform the data to match our interface
          const transformedHours: HourTour[] = h.map(hour => ({
            ...hour,
          }));
          const thereIsNoDefault = editing ? transformedHours.findIndex((hour) => hour.HourTourID == contentOrder.HourTourID) == -1 : true;
          if (thereIsNoDefault && transformedHours.length > 0) setHourId(transformedHours[0].HourTourID);
          else setHourId(typeof contentOrder.HourTourID === 'number' ? contentOrder.HourTourID : -1);
          setHours(transformedHours);
        } catch (error) {
          console.error("Error loading hours:", error);
        }
      }
    };
    cargarData();
  }, [dateId, contentOrder.HourTourID, editing, loading]);

  useEffect(() => {
    const cargarData = async () => {
      if (hourId != -1 && !loading) {
        try {
          const p = await getPriceTours(hourId.toString());
          // Transform the data to match our interface
          const transformedPrices: PriceTour[] = p.map(price => ({
            ...price,
          }));
          const thereIsNoDefault = editing ? transformedPrices.findIndex((pric) => pric.PricTourID == contentOrder.PricTourID) == -1 : true;
          if (thereIsNoDefault && transformedPrices.length > 0) setPricId(transformedPrices[0].PricTourID);
          else setPricId(typeof contentOrder.PricTourID === 'number' ? contentOrder.PricTourID : -1);
          setPrices(transformedPrices);
        } catch (error) {
          console.error("Error loading prices:", error);
        }
      }
    };
    cargarData();
  }, [hourId, contentOrder.PricTourID, editing, loading]);

  const handleOk = async () => {
    try {
      const tour: Tour | undefined = await getTourById(tourId ?? 0);
      const price = prices.find(p => p.PricTourID == pricId);
      const hour = hours.find(h => h.HourTourID == hourId);
      const date = dates.find(d => d.DateTourID == dateId);

      // Create content object without spreading potentially incompatible objects
      const content: ContentOrder = {
        ...contentOrder,
        ContOrdeUnits: parseInt(contentOrder.ContOrdeUnits?.toString() ?? "0")
      };

      // Manually add properties from other objects
      if (tour) {
        Object.assign(content, {
          TourID: tour.TourID,
          TourName: tour.TourName,
          // Add other tour properties as needed
        });
      }

      if (price) {
        Object.assign(content, {
          PricTourID: price.PricTourID,
          PricTourName: price.PricTourName,
          PricTour: typeof price.PricTour === 'string' ? parseFloat(price.PricTour) : price.PricTour,
          // Add other price properties as needed
        });
      }

      if (hour) {
        Object.assign(content, {
          HourTourID: hour.HourTourID,
          HourTour: hour.HourTour,
          // Handle the null case for HourTourRollCalled
          HourTourRollCalled: hour.HourTourRollCalled !== null ? hour.HourTourRollCalled : undefined,
          HourTourAvailable: hour.HourTourAvailable,
          DateTourID: hour.DateTourID,
          LocaID: hour.LocaID,
          ProvID: hour.ProvID,
          LocaName: hour.LocaName,
          LocaI18nCode: hour.LocaI18nCode,
          ProvName: hour.ProvName,
          available: hour.available,
        });
      }

      if (date) {
        Object.assign(content, {
          DateTourID: date.DateTourID,
          DateTour: date.DateTour,
        });
      }

      if (!editing)
        content.id = generateNanoId();

      console.log(content)
      onOk(content);
      handleClose();
    } catch (error) {
      console.error("Error saving content order:", error);
    }
  };

  const handleClose = () => {
    setLoading(true);
    onClose();
  };

  return (
    <>
      <Modal
        title={editing ? "Editar Contenido" : "Agregar Contenido"}
        open={show} // Use 'open' instead of 'visible' for newer versions of Ant Design
        onOk={handleOk}
        onCancel={handleClose}
        okText='Guardar'
        cancelText='Cancelar'
      >
        <Row>
          <Col md={24} style={{ paddingBottom: 12 }}>
            {!loading ?
              <OTTourSelector style={{ width: '100%' }} onChange={v => setTourId(v)} value={tourId} />
              : <Spin size={"small"} />
            }
          </Col>
          <Col md={24} style={{ paddingBottom: 12 }}>
            <OTSelect value={dateId != -1 ? dateId : undefined} onChange={v => setDateId(v as number)} style={{ width: '100%' }} >
              {dates.map(d =>
                <OTSelect.Option key={d.DateTourID} value={d.DateTourID}>{mySQLToFormat(d.DateTour, formatOnlyDate)}</OTSelect.Option>
              )}
            </OTSelect>
          </Col>
          <Col md={24} style={{ paddingBottom: 12 }}>
            <OTSelect value={hourId != -1 ? hourId : undefined} onChange={v => setHourId(v as number)} style={{ width: '100%' }} >
              {hours.map(d =>
                <OTSelect.Option key={d.HourTourID} value={d.HourTourID}>{d.HourTour?.substring(11, 16) ?? ''} | {d.ProvName ?? ''} | {d.LocaName ?? ''}</OTSelect.Option>
              )}
            </OTSelect>
          </Col>
          <Col md={24} style={{ paddingBottom: 12 }}>
            <OTSelect value={pricId != -1 ? pricId : undefined} onChange={v => setPricId(v as number)} style={{ width: '100%' }} >
              {prices.map(d =>
                <OTSelect.Option key={d.PricTourID} value={d.PricTourID}>{d.PricTourName} | {d.PricTour}€</OTSelect.Option>
              )}
            </OTSelect>
          </Col>
          <Col md={24}>
            <Input placeholder="Cantidad"
              name="ContOrdeUnits"
              value={contentOrder.ContOrdeUnits || ''}
              onChange={handleChange}
              type="number"
            />
            <label style={{ float: 'right' }}>Disponibles: {(hours.find(x => x.HourTourID == hourId) ?? { HourTourAvailable: 'Seleccione' }).HourTourAvailable}</label>
          </Col>
        </Row>
      </Modal>
    </>
  );
};

export default OrderContent;