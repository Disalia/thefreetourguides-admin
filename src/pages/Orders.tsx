import { PlusCircleOutlined, SearchOutlined, StarOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, DatePicker, Input, App, Modal, Row, Switch, Table } from "antd";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OTTableActions from "../components/OTTableActions";
import { formatFullDate, formatMySQLDate, dayjsFormatOnlyDate } from "../constants/dates";
import { PaymentMethods, PaymentMethodsTexts, PaymentStatusColored, PaymentStatusTexts } from "../constants/payments";
import { getOrdersWithQuery, reSendEmailByOrdeId } from "../providers/orders.providers";
import { useFilters } from "../hooks/useFilters";
import OTLimitSelector from '../components/Selectors/OTLimitSelector';
import { queryLimits } from "../constants/queryLimits.constants";
import { format } from 'date-fns';
import dayjs from 'dayjs';
import type { Order as ApiOrder } from "../types/api.types";

interface Order extends ApiOrder {
  OrdeName: string;
  OrdeLastName: string;
  OrdeEmail: string;
  OrdeTotal: number;
  OrdeSubtotal: number;
  OrdeDiscount: number;
  CoupID: number;
  CoupCode: string;
  AffiID?: number;
  AffiCode?: string;
  OrdePayMethod: number;
  totalPeople: number;
  resendProvider?: boolean; // Added property for resendProvider
}

const Orders = () => {
  const {message} = App.useApp();
  const navigate = useNavigate();
  const { filters, setFilters } = useFilters();
  const [firstLoad, setFirstLoad] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [query, setQuery] = useState<string>('');
  const [orderSelected, setOrderSelected] = useState<Order>({} as Order);
  const [showResend, setShowResend] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<dayjs.Dayjs | undefined>(undefined);
  const [endDate, setEndDate] = useState<dayjs.Dayjs | undefined>(undefined);
  const [limit, setLimit] = useState<number>(queryLimits[0]);

  const loadFiltersPersistent = useCallback(() => {
    if (filters && typeof filters === 'object' && 'o' in filters) {
      const orderFilters = filters.o as Record<string, unknown>;
      
      if (orderFilters.startDate !== undefined && typeof orderFilters.startDate === 'number') {
        // Convert unix timestamp to Dayjs
        setStartDate(dayjs(new Date(orderFilters.startDate * 1000)));
      }
      if (orderFilters.endDate !== undefined && typeof orderFilters.endDate === 'number') {
        // Convert unix timestamp to Dayjs
        setEndDate(dayjs(new Date(orderFilters.endDate * 1000)));
      }
      if (orderFilters.limit !== undefined && typeof orderFilters.limit === 'number') setLimit(orderFilters.limit);
      if (orderFilters.query !== undefined && typeof orderFilters.query === 'string') setQuery(orderFilters.query);
    }
    setFirstLoad(false);
    setUpdate(true);
  }, [filters]);

  useEffect(() => {
    const cargarData = async () => {
      if (firstLoad) {
        loadFiltersPersistent();
      } else if (update) {
        const data: Record<string, string | number> = { search: query, limit }; // Using Record for data to accommodate dynamic properties

        if (startDate && endDate) {
          data.start = format(startDate.toDate(), formatMySQLDate);
          data.end = format(endDate.toDate(), formatMySQLDate);
        }
        try {
          const result = await getOrdersWithQuery(data);
          setOrders(result as unknown as Order[]);
        } catch (error) {
          console.error("Error loading orders:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update]);

  useEffect(() => {
    if (filters && typeof filters === 'object') {
      setFilters({ ...filters, o: { ...(filters.o as Record<string, unknown>), limit, query } });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, query]);

  const reSendEmailOfOrder = async () => {
    setLoading(true);
    try {
      await reSendEmailByOrdeId(orderSelected.OrdeEmail, orderSelected.OrdeID.toString(), orderSelected.resendProvider ?? false);
      message.success("Correo Electrónico (re)enviado.");
    } catch (error) {
      console.error("Error resending email:", error);
      message.error("Failed to resend email");
    }
    setOrderSelected({} as Order);
    setLoading(false);
    setShowResend(false);
  };

  const handleChangeDate = (dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => {
    const o: Record<string, number> = { limit }; // Using Record for o to accommodate dynamic properties
    if (dates != null) {
      const [start, end] = dates;
      setStartDate(start || undefined);
      setEndDate(end || undefined);
      
      // Convert dates to unix timestamps
      if (start) {
        o.startDate = Math.floor(start.toDate().getTime() / 1000);
      }
      if (end) {
        o.endDate = Math.floor(end.toDate().getTime() / 1000);
      }
    } else {
      setStartDate(undefined);
      setEndDate(undefined);
    }
    setFilters({ ...filters, o });
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Reservas' }]} />

      <Row>
        <Col lg={24} xxl={24}>
          <Row>
            <Col md={24}>
              <div style={{ float: 'right' }}>
                <Button type='primary' onClick={() => navigate('/orders/add')}
                  icon={<PlusCircleOutlined />}>Agregar Reserva</Button>
                <Button type='primary' onClick={() => navigate('/orders/add/dynamic')}
                  style={{ marginLeft: 10 }}
                  icon={<StarOutlined />} > Agregar Dinamicamente</Button>
              </div>
            </Col>
          </Row>
        </Col>
        <Col lg={24} xxl={24} style={{ marginTop: 10 }}>
          <form onSubmit={e => { e.preventDefault(); setUpdate(true) }}>
            <Row>
              <Col lg={10}>
                <Input placeholder="Busqueda Por Texto Libre" value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </Col>
              <Col lg={8}>
                <DatePicker.RangePicker
                  style={{ width: '100%' }} value={startDate && endDate ? [startDate, endDate] : null}
                  onChange={handleChangeDate}
                  format={dayjsFormatOnlyDate} />
              </Col>
              <Col lg={3}>
                <OTLimitSelector onChange={setLimit} value={limit} style={{ width: '100%' }} />
              </Col>
              <Col lg={3}>
                <Button type='primary' htmlType='submit' style={{ width: '100%' }}><SearchOutlined />Buscar</Button>
              </Col>
            </Row>
          </form>
        </Col>
        <Col lg={24} xxl={24}>
          <Table rowKey={'OrdeID'} columns={[
            { title: "ID", dataIndex: 'OrdeID' },
            { title: "Nombre Apellido/s", render: (o: Order) => `${o.OrdeName} ${o.OrdeLastName}` },
            { title: "Correo Electrónico", dataIndex: 'OrdeEmail' },
            {
              title: "Fecha Compra", render: (o: Order) => {
                try {
                  // Try to parse the date string directly
                  const date = new Date(o.OrdeTimestamp);
                  return format(date, formatFullDate);
                } catch {
                  // If parsing fails, return the original string
                  return o.OrdeTimestamp;
                }
              }
            },
            {
              title: "Total", render: (o: Order) => <>{o.OrdeTotal}€<br />
                <span style={{ color: PaymentStatusColored[o.OrdePaymentStatus] }}>{PaymentStatusTexts[o.OrdePaymentStatus]}</span>
              </>
            },
            {
              title: "Subtotal / Descuento", render: (o: Order) =>
                <>{o.OrdeSubtotal}€
                  <br />
                  {(o.OrdeTotal - o.OrdeSubtotal).toFixed(2)} ({o.OrdeDiscount}%)
                  <br />
                  <Link to={`/coupons/${o.CoupID}/edit`}>{o.CoupCode}</Link>
                </>
            },
            {
              title: "Afiliado", render: (a: Order) => a.AffiID != undefined
                ? <Link to={`/affiliates/${a.AffiID}/edit`}>{a.AffiCode}</Link>
                : 'Sin Afiliado'
            },
            {
              title: "Método Pago", render: (o: Order) => <>
                {PaymentMethodsTexts[o.OrdePayMethod]}
              </>
            },
            {
              title: "Viajeros", render: (o: Order) => <>
                {o.totalPeople || ''}
              </>
            },
            {
              title: "Acciones", render: (o: Order) => 
                <OTTableActions
                  onPeople={() => navigate(`/orders/${o.OrdeID}/assistants`)}
                  onCart={() => navigate('/orders/' + o.OrdeID + '/content')}
                  onEmail={() => {
                    setOrderSelected(o);
                    setShowResend(true);
                  }}
                  onEdit={() => navigate('/orders/' + o.OrdeID + '/edit')}
                  onPrice={o.OrdePayMethod == PaymentMethods.PAYPAL_METHOD
                    || o.OrdePayMethod == PaymentMethods.PAYCOMET_METHOD
                    || o.OrdePayMethod == PaymentMethods.STRIPE_METHOD
                    ? () => navigate('/orders/' + o.OrdeID + '/payment')
                    : false
                  }
                  onInfo={() => navigate('/orders/' + o.OrdeID + '/info')}
                  priceTooltip={"Información de Pago"}
                  breakLineBeforeMoney
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={orders} loading={loading} />
        </Col>
      </Row>
      <Modal
        open={showResend} confirmLoading={loading} // Use 'open' instead of 'visible' for newer versions of Ant Design
        title={"(Re)Enviar Correo Electrónico Reserva"}
        okText={"(Re)Enviar"}
        cancelText={"Cancelar"}
        onOk={reSendEmailOfOrder}
        onCancel={() => {
          setOrderSelected({} as Order);
          setShowResend(false);
        }}
      >
        <Input name="to" placeholder="Correo Electrónico" value={orderSelected.OrdeEmail}
          onChange={({ target: { value: v } }) => setOrderSelected({ ...orderSelected, OrdeEmail: v })}
        />
        <div style={{ paddingTop: 10 }}>
          <Switch id="send" onChange={v => setOrderSelected({ ...orderSelected, resendProvider: v })} />
          &nbsp;
          <label htmlFor="send" style={{ paddingLeft: 10, fontSize: 15, userSelect: 'none' }}>Enviar Provedor</label>
        </div>
      </Modal>
    </>
  );
};

export default Orders;