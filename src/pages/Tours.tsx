import { CalendarOutlined, PlusCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Input, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getToursWithQueries } from "../providers/apis.providers";
import OTImage from "../components/OTImage";
import OTTableActions from "../components/OTTableActions";
import { useUser } from "../hooks/userHooks";
import { Role } from "../constants/roles";
import { Tour as TourSelector } from "../components/Selectors/OTTourTypeSelector";
import { getProviderToursByProvId } from "../providers/providerTours.providers";
import type { Tour } from "../types/api.types";

const Tours = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const roleId = user?.roleId || 0;

  const [actividades, setActividades] = useState<Tour[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(true);
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    const cargarData = async () => {
      if (update) {
        try {
          let tours: Tour[] = [];
          if (roleId === Role.ADMIN) {
            // For admin, get all tours with search query
            tours = await getToursWithQueries({ searchRaw: query });
          } else {
            // For providers, get only their tours with search query
            const providerTours = await getProviderToursByProvId(false, { searchRaw: query });
            // Extract tour data from provider tours
            tours = providerTours.map(pt => pt.tours).filter(t => t !== undefined) as Tour[];
          }
          setActividades(tours);
        } catch (error) {
          console.error("Error loading tours:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  }, [update, query, roleId]);

  // Define columns conditionally based on role
  const columns = [
    roleId == Role.ADMIN ? { title: "Orden", dataIndex: 'TourOrderPos' } : {},
    { title: "ID", dataIndex: 'TourID' },
    { title: "Nombre", dataIndex: 'TourName' },
    { title: "Tipo", render: (t: Tour) => TourSelector.TypesText[t.TourType ?? 0] },
    roleId == Role.ADMIN ? { 
      title: "Ciudad", 
      render: (t: Tour) => <span>(ID: {t.CityID || t.cities?.CityID}) {t.cities?.CityName}</span> 
    } : {},
    { title: "Duración", dataIndex: 'TourDuration' },
    roleId == Role.ADMIN ? { 
      title: "Dirección", 
      render: (t: Tour) => (<>{t.TourDirection}<br />{t.TourLat} | {t.TourLng}</>) 
    } : {},
    { title: "Cierre", dataIndex: 'TourCloseMinsBefore' },
    roleId == Role.PROVIDER ? {
      title: "Horario", render: (t: Tour) => <Button icon={<CalendarOutlined />}
        onClick={() => navigate('/tours/' + t.TourID + '/settings')}
      >Ver Horarios</Button>
    } : {},
    { title: "Principal", render: (t: Tour) => <OTImage fileName={t.TourMainPhoto ?? ''} /> },
    { title: "Grande", render: (t: Tour) => <OTImage fileName={t.TourBigPhoto ?? ''} /> },
    roleId == Role.ADMIN ? {
      title: "Acciones", render: (t: Tour) => <OTTableActions
        onTranslation={() => navigate('/tours/' + t.TourID + '/i18n')}
        onEdit={() => navigate('/tours/' + t.TourID + '/edit')}
        onSettings={() => navigate('/tours/' + t.TourID + '/settings')}
      />
    } : {}
  ].filter(col => Object.keys(col).length > 0); // Remove empty column objects

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Tours' }]} />

      <Row>
        {roleId == Role.ADMIN
          ? <Col xl={24}>
            <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/tours/add')}>
              <PlusCircleOutlined />Agregar Tour
            </Button>
          </Col> : null
        }
        <Col xl={24} style={{ marginTop: 10 }}>
          <form onSubmit={e => { e.preventDefault(); setUpdate(true) }}>
            <Input placeholder="Busqueda Por Texto Libre" value={query}
              onChange={e => setQuery(e.target.value)} style={{ padding: '0 0 0 10px' }}
              suffix={<Button type='primary' htmlType='submit'><SearchOutlined />Buscar</Button>}
            />
          </form>
        </Col>
        <Col xl={24}>
          <Table rowKey={'TourID'} columns={columns} locale={{ emptyText: 'No hay registros' }} dataSource={actividades} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default Tours;