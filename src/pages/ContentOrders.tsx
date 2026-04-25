import { SearchOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Input, Row, Table, DatePicker, Spin } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getContentOrdersByQuery, getTotalUnits } from "../providers/contentOrders.providers";
import OTTableActions from "../components/OTTableActions";
import {
  dayjsFormatOnlyDate,
  dayjsFormatMySQLDate,
} from "../constants/dates";
import { formatISOToDDMMYYYYHHMM, unixToDate } from "../utils/dates.utils";
import dayjs from "dayjs";
import OTLimitSelector from "../components/Selectors/OTLimitSelector";
import { queryLimits } from "../constants/queryLimits.constants";
import { useUser } from "../hooks/userHooks";
import { useFilters } from "../hooks/useFilters";
import { Role } from "../constants/roles";
import { green, orange, blue } from "@ant-design/colors";
import type { ContentOrder as ApiContentOrder } from "../types/api.types";

// Extended interface to include additional properties used in the component
interface ContentOrder extends ApiContentOrder {
  order?: {
    OrdeEmail?: string;
    OrdeName?: string;
    OrdeLastName?: string;
    OrdeID?: number;
  };
}

// Interface for the filters
interface ContentOrdersFilters {
  cO?: {
    startDate?: number;
    endDate?: number;
    limit?: number;
    query?: string;
  };
}

const ContentOrders = () => {
  const navigate = useNavigate();
  const { filters, setFilters } = useFilters() as {
    filters: ContentOrdersFilters | undefined;
    setFilters: React.Dispatch<
      React.SetStateAction<ContentOrdersFilters | undefined>
    >;
  };
  const [firstLoad, setFirstLoad] = useState(true);
  const [update, setUpdate] = useState(false);

  const [contentOrders, setContentOrders] = useState<ContentOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [startDate, setStartDate] = useState<dayjs.Dayjs | undefined>(
    undefined
  );
  const [endDate, setEndDate] = useState<dayjs.Dayjs | undefined>(undefined);
  const [limit, setLimit] = useState(queryLimits[0]);
  const [totalUnits, setTotalUnits] = useState<number>(0);
  const [loadingTotal, setLoadingTotal] = useState<boolean>(false);

  const { user } = useUser();
  const roleId = user?.roleId || 0;

  const loadFiltersPersistent = () => {
    if (filters) {
      if (filters?.cO?.startDate !== undefined)
        setStartDate(dayjs(unixToDate(filters.cO.startDate)));
      if (filters?.cO?.endDate !== undefined)
        setEndDate(dayjs(unixToDate(filters.cO.endDate)));
      if (filters?.cO?.limit !== undefined) setLimit(filters.cO.limit);
      if (filters?.cO?.query !== undefined) setQuery(filters.cO.query);
    }
    setFirstLoad(false);
    setUpdate(true);
  };

  useEffect(() => {
    const cargarData = async () => {
      if (firstLoad) {
        loadFiltersPersistent();
      } else if (update) {
        const data: Record<string, unknown> = { search: query, limit };

        if (startDate && endDate) {
          data.start = startDate.format(dayjsFormatMySQLDate);
          data.end = endDate.format(dayjsFormatMySQLDate);
        }

        const cO = await getContentOrdersByQuery(data);
        setContentOrders(cO);
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update]);

  useEffect(() => {
    setFilters({ ...filters, cO: { ...filters?.cO, limit, query } });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, query]);

  useEffect(() => {
    loadTotalUnits();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startDate, endDate, query]);

  const handleChangeDate = (dates: [dayjs.Dayjs | null, dayjs.Dayjs | null] | null) => {
    const cO: Record<string, unknown> = { limit };
    if (dates != undefined && dates[0] !== null && dates[1] !== null) {
      setStartDate(dates[0]);
      setEndDate(dates[1]);

      cO.startDate = dates[0].unix();
      cO.endDate = dates[1].unix();
    } else {
      setStartDate(undefined);
      setEndDate(undefined);
    }

    setFilters({ ...filters, cO });
  };

  const loadTotalUnits = async () => {
    setLoadingTotal(true);
    try {
      const params: Record<string, unknown> = {};
      
      if (startDate && endDate) {
        params.start = startDate.format(dayjsFormatMySQLDate);
        params.end = endDate.format(dayjsFormatMySQLDate);
      }
      
      if (query) {
        params.search = query;
      }
      
      const units = await getTotalUnits(params);
      setTotalUnits(units);
    } catch (error) {
      console.error('Error loading total units:', error);
      setTotalUnits(0);
    } finally {
      setLoadingTotal(false);
    }
  };

  return (
    <>
      <Breadcrumb
        style={{ marginTop: 0, marginBottom: 10 }}
        items={[
          { 
            title: (
              <span>
                Contenido Reservas |
                <span style={{ marginLeft: 8, fontSize: '14px', color: '#1890ff' }}>
                  <Spin spinning={loadingTotal} size="small" style={{ marginRight: 4 }} />
                  Total unidades: {totalUnits.toLocaleString()}
                </span>
              </span>
            ) 
          }
        ]}
      />

      <Row>
        <Col lg={24}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setUpdate(true);
            }}
          >
            <Row>
              <Col lg={10}>
                <Input
                  placeholder="Busqueda Por Texto Libre"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </Col>
              <Col lg={8}>
                <DatePicker.RangePicker
                  style={{ width: "100%" }}
                  value={startDate && endDate ? [startDate, endDate] : null}
                  onChange={handleChangeDate}
                  format={dayjsFormatOnlyDate}
                />
              </Col>
              <Col lg={3}>
                <OTLimitSelector
                  onChange={setLimit}
                  value={limit}
                  style={{ width: "100%" }}
                />
              </Col>
              <Col lg={3}>
                <Button
                  type="primary"
                  htmlType="submit"
                  style={{ width: "100%" }}
                >
                  <SearchOutlined />
                  Buscar
                </Button>
              </Col>
            </Row>
          </form>
        </Col>
        <Col lg={24}>
          <Table
            columns={[
              { title: "ID", dataIndex: "ContOrdeID" },
              {
                title: "Comprador",
                render: (c: ContentOrder) => (
                  <>
                    {c.OrdeEmail ? (
                      <>
                        {c.OrdeEmail}
                        <br />
                      </>
                    ) : null}
                    {c.OrdeName} {c.OrdeLastName}
                  </>
                ),
              },
              { title: "ID Reserva", dataIndex: "OrdeID" },
              {
                title: "Hora Actividad",
                render: (c: ContentOrder) =>
                  c.ContOrdeTime
                    ? formatISOToDDMMYYYYHHMM(c.ContOrdeTime)
                    : "",
              },
              { title: "Tour", dataIndex: "TourName" },
              { title: "Idioma Activdad", dataIndex: "LocaName" },
              roleId == Role.ADMIN
                ? { title: "Proveedor", dataIndex: "ProvName" }
                : {},
              { title: "Tipo Viajero", dataIndex: "ContOrdePriceName" },
              { title: "Viajeros", dataIndex: "ContOrdeUnits" },
              {
                title: "Presentado",
                render: (h: ContentOrder) =>
                  h.HourTourRollCalled === 1 ? h.ContOrdeShowed : "No Pasada",
              },
              {
                title: "Precio Unidad",
                render: (c: ContentOrder) => `${c.ContOrdePriceUnit}€`,
              },
              roleId == Role.ADMIN
                ? {
                    title: "Facturación",
                    render: (o: ContentOrder) => (
                      <>
                        <span
                          style={{
                            color: o.ContOrdeInvoiced === 1 ? green[5] : orange[5],
                          }}
                        >
                          {o.ContOrdeInvoiced === 1 ? "Facturada" : "No Facturada"}
                          {o.ContOrdeInvoiced === 1 ? (
                            <span style={{ color: blue[7] }}>
                              {" "}
                              | {o.ContOrdeInvoiceNumber}
                            </span>
                          ) : null}
                        </span>
                        <br />
                      </>
                    ),
                  }
                : {},
              roleId == Role.ADMIN
                ? {
                    title: "Acciones",
                    render: (cO: ContentOrder) => (
                      <OTTableActions
                        onEdit={() =>
                          navigate(
                            `/orders/${cO.OrdeID}/content/${cO.ContOrdeID}/edit`
                          )
                        }
                        onInfo={() =>
                          navigate(`/orders/${cO.OrdeID}/edit`)
                        }
                      />
                    ),
                  }
                : {},
            ]}
            locale={{ emptyText: "No hay registros" }}
            dataSource={contentOrders}
            loading={loading}
            rowKey="ContOrdeID"
          />
        </Col>
      </Row>
    </>
  );
};

export default ContentOrders;
