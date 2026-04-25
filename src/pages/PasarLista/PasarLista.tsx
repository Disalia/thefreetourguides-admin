import { PhoneOutlined, SaveOutlined, SearchOutlined, TableOutlined } from "@ant-design/icons";
import { Button, Card, Checkbox, Col, Input, App, Row, Table } from "antd";
import type { CheckboxChangeEvent } from 'antd/es/checkbox';
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiInstance } from "../../providers/apis.providers";
import { getContentOrdersByQuery } from "../../providers/contentOrders.providers";

interface Assistant {
  [key: string]: string | null; // Values can be string or null
}

interface ContentOrder {
  ContOrdeID: number;
  OrdeID: number;
  TourID: number;
  DateTourID: number;
  HourTourID: number;
  ContOrdeAdults: number;
  ContOrdeChildren: number;
  ContOrdeBabies: number;
  ContOrdeTotal: number;
  ContOrdeDiscount: number;
  // Extended properties that come from the API query
  OrdeName: string;
  OrdeLastName: string;
  OrdePhone: string;
  OrdeEmail: string;
  ContOrdePriceName: string;
  ContOrdeUnits: number;
  ContOrdeShowed?: number;
  ContOrdeIsChecked?: boolean;
  showAssistants?: boolean;
  assistants?: Assistant[] | null;
  [key: string]: string | number | boolean | Assistant[] | null | undefined; // Index signature for dynamic properties
}

const PasarLista = () => {
  const { hourTourId } = useParams<{ hourTourId?: string }>();
  const navigate = useNavigate();
  const {message} = App.useApp();
  const [fetchContentOrders, setFetchContentOrders] = useState<ContentOrder[]>([]);
  const [contentOrders, setContentOrders] = useState<ContentOrder[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hasAssistantInfo, setHasAssistantInfo] = useState<boolean>(false);

  const [tableView, setTableView] = useState<boolean>(false);

  useEffect(() => {
    const cargarData = async () => {
      if (hourTourId) {
        try {
          const cO = await getContentOrdersByQuery({ hourTourId });
          const typedCO = cO as unknown as ContentOrder[];
          setContentOrders(typedCO);

          if (typedCO.length > 0)
            setHasAssistantInfo(typedCO[0].assistants != null);

          setFetchContentOrders(typedCO);
        } catch (error) {
          console.error("Error loading content orders:", error);
        }
      }
    };
    cargarData();
  }, [hourTourId]);

  const changeShowed = (contOrdeId: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const tempFetchContentOrder = [...fetchContentOrders];
    const tempContentOrder = [...contentOrders];

    const fI = tempFetchContentOrder.findIndex(e => e.ContOrdeID == contOrdeId);
    const cI = tempContentOrder.findIndex(e => e.ContOrdeID == contOrdeId);

    tempFetchContentOrder[fI].ContOrdeShowed = parseInt(e.target.value) || 0; // Handle NaN
    tempContentOrder[cI].ContOrdeShowed = parseInt(e.target.value) || 0; // Handle NaN

    setFetchContentOrders(tempFetchContentOrder);
    setContentOrders(tempContentOrder);
  };

  const changeChecked = (contOrdeId: number, e: CheckboxChangeEvent) => {
    const tempFetchContentOrder = [...fetchContentOrders];
    const tempContentOrder = [...contentOrders];

    const fI = tempFetchContentOrder.findIndex(e => e.ContOrdeID == contOrdeId);
    const cI = tempContentOrder.findIndex(e => e.ContOrdeID == contOrdeId);

    tempFetchContentOrder[fI].ContOrdeIsChecked = e.target.checked;
    tempContentOrder[cI].ContOrdeIsChecked = e.target.checked;

    setFetchContentOrders(tempFetchContentOrder);
    setContentOrders(tempContentOrder);
  };

  const changeShowAssistants = (contOrdeId: number, v: boolean) => {
    const tempFetchContentOrder = [...fetchContentOrders];
    const tempContentOrder = [...contentOrders];

    const fI = tempFetchContentOrder.findIndex(e => e.ContOrdeID == contOrdeId);
    const cI = tempContentOrder.findIndex(e => e.ContOrdeID == contOrdeId);

    tempFetchContentOrder[fI].showAssistants = v;
    tempContentOrder[cI].showAssistants = v;

    setFetchContentOrders(tempFetchContentOrder);
    setContentOrders(tempContentOrder);
  };

  const enviarResultado = async () => {
    if (hourTourId) {
      try {
        const { data } = await apiInstance.post('/contentOrders/rollCall', { contentOrders, hourTourId });
        message.success(data.message);
        navigate("/rollcall");
      } catch (error) {
        console.error("Error submitting roll call:", error);
        message.error("Failed to submit roll call");
      }
    }
  };

  const handleSearch = (e?: React.FormEvent) => {
    e?.preventDefault();

    let tempContentOrders = [...fetchContentOrders];

    if (searchQuery.length > 0) {
      tempContentOrders = tempContentOrders.filter(cO =>
        (cO.OrdeName + '').toLowerCase().includes(searchQuery.toLowerCase())
        || (cO.OrdeLastName + '').toLowerCase().includes(searchQuery.toLowerCase())
        || (cO.OrdePhone + '').toLowerCase().includes(searchQuery.toLowerCase())
        || (cO.OrdeID + '').toLowerCase().includes(searchQuery.toLowerCase())
        || (cO.ContOrdeID + '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setContentOrders(tempContentOrders);
  };

  return (
    <>
      <Row>
        <Col span={24} lg={hasAssistantInfo ? 24 : 20} xl={hasAssistantInfo ? 24 : 20} xxl={hasAssistantInfo ? 20 : 16} style={{ paddingBottom: 12 }}>
          <Button icon={tableView ? <PhoneOutlined /> : <TableOutlined />}
            type="primary" style={{ float: 'right' }}
            onClick={() => setTableView(!tableView)}>
            {tableView ? 'Vista Movil' : 'Vista Tabla'}
          </Button>
        </Col>
        <Col span={24} lg={hasAssistantInfo ? 24 : 20} xl={hasAssistantInfo ? 24 : 20} xxl={hasAssistantInfo ? 20 : 16} style={{ paddingBottom: 12 }}>
          <form onSubmit={handleSearch}>
            <Input placeholder="Buscar" style={{ width: "100%" }}
              onChange={(e) => setSearchQuery(e.target.value)} value={searchQuery}
              suffix={
                <Button icon={<SearchOutlined />}
                  type="primary" style={{ float: 'right', width: "100%" }}
                  htmlType="submit"
                >Buscar</Button>
              }
            />
          </form>
        </Col>
        {tableView
          ? null
          : contentOrders.map((c) =>
            <Col span={24} lg={hasAssistantInfo ? 24 : 20} xl={hasAssistantInfo ? 24 : 20} xxl={hasAssistantInfo ? 20 : 16} key={'cO-' + c.ContOrdeID}>
              <Card style={{ width: '100%', marginBottom: 10 }}>
                <Row>
                  <Col span={24}>
                    ID: <b>{c.ContOrdeID}</b>
                  </Col>
                  <Col span={24}>
                    Name: <b>{c.OrdeName} {c.OrdeLastName}</b>
                  </Col>
                  <Col span={24}>
                    Phone: <b>
                      <a href={'tel://' + c.OrdePhone} target="_blank" rel="noopener noreferrer">{c.OrdePhone}</a>
                    </b>
                  </Col>
                  <Col span={24}>
                    Email: <b>
                      <a href={'mailto:' + c.OrdeEmail} target="_blank" rel="noopener noreferrer">{c.OrdeEmail}</a>
                    </b>
                  </Col>
                  <Col span={24}>
                    Type: <b>{c.ContOrdePriceName} x{c.ContOrdeUnits}</b>
                  </Col>

                  {c.assistants != null
                    ? <Col span={24}>
                      <Button type="link"
                        style={{ display: 'block', paddingLeft: 0 }}
                        onClick={() => changeShowAssistants(c.ContOrdeID, !(c.showAssistants == null || c.showAssistants))}>
                        Mostrar Asistentes
                      </Button>
                      {(c.showAssistants == null || c.showAssistants)
                        ? <ol style={{ display: 'block', paddingLeft: 24 }}>
                          {c.assistants.map((a, i) =>
                            <li key={i}>{Object.values(a).filter(v => v != null).join(' - ')}</li>
                          )}</ol>
                        : ''
                      }
                    </Col>
                    : null
                  }
                  <Col span={24} style={{ paddingTop: 10, display: 'flex', alignItems: 'center' }}>
                    <div style={{ display: 'inline-block', width: 'calc(100% - 33px)' }}>
                      <Input value={c.ContOrdeShowed} onChange={e => changeShowed(c.ContOrdeID, e)} type="number" />
                    </div>
                    <div style={{ display: 'inline-block' }}>
                      <Checkbox checked={c.ContOrdeIsChecked} onChange={e => changeChecked(c.ContOrdeID, e)} />
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          )}
        <Col span={24} lg={hasAssistantInfo ? 24 : 20} xl={hasAssistantInfo ? 24 : 20} xxl={hasAssistantInfo ? 20 : 16}>
          {tableView ? <Table rowKey={'ContOrdeID'} columns={[
            { title: "ID", dataIndex: "ContOrdeID" },
            {
              title: "Comprador", render: (o: ContentOrder) => <>{o.OrdeName} {o.OrdeLastName}<br />
                <a href={'tel://' + o.OrdePhone} target="_blank" rel="noopener noreferrer">{o.OrdePhone}</a>
              </>
            },
            { title: "Tipo Viajero", dataIndex: "ContOrdePriceName" },
            { title: "Viajeros", dataIndex: "ContOrdeUnits" },
            hasAssistantInfo
              ? {
                title: "Asistentes", render: (c: ContentOrder) => <>
                  {(c.showAssistants == null || c.showAssistants)
                    ? <ol style={{ display: 'block', paddingLeft: 20 }}>
                      {c.assistants?.map((a, i) =>
                        <li key={i}>{Object.values(a).filter(v => v != null).join(' - ')}</li>
                      )}</ol>
                    : ''
                  }
                </>
              } : {},
            {
              title: "Asistencia", render: (c: ContentOrder) =>
                <Input value={c.ContOrdeShowed} onChange={e => changeShowed(c.ContOrdeID, e)} type="number" />
            },
            { title: 'Check', render: (c: ContentOrder) => <Checkbox checked={c.ContOrdeIsChecked} onChange={e => changeChecked(c.ContOrdeID, e)} /> },
          ]} dataSource={contentOrders} pagination={false} /> : null}
          <Button style={{ float: 'right', marginTop: 12 }} type='primary' onClick={enviarResultado}
          ><SaveOutlined />&nbsp;Marcar Lista</Button>
        </Col>
      </Row>
    </>
  );
};

export default PasarLista;