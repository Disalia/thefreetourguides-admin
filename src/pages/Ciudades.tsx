import { PlusCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Input, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCitiesWithQueries } from "../providers/apis.providers";
import OTImage from "../components/OTImage";
import OTTableActions from "../components/OTTableActions";
import type { City } from "../types/api.types";

const Ciudades = () => {
  const navigate = useNavigate();
  const [ciudades, setCiudades] = useState<City[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(true);
  const [query, setQuery] = useState<string>('');

  useEffect(() => {
    const cargarCiudades = async () => {
      if (update) {
        try {
          const cities = await getCitiesWithQueries({ searchRaw: query });
          setCiudades(cities);
        } catch (error) {
          console.error("Error loading cities:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarCiudades();
  }, [update, query]);

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Ciudades' }]} />

      <Row>
        <Col lg={24} xxl={20}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/cities/add')}>
            <PlusCircleOutlined />Agregar Ciudad
          </Button>
        </Col>
        <Col xl={24} xxl={20} style={{ marginTop: 10 }}>
          <form onSubmit={e => { e.preventDefault(); setUpdate(true) }}>
            <Input placeholder="Busqueda Por Texto Libre" value={query}
              onChange={e => setQuery(e.target.value)} style={{ padding: '0 0 0 10px' }}
              suffix={<Button type='primary' htmlType='submit'><SearchOutlined />Buscar</Button>}
            />
          </form>
        </Col>
        <Col xl={24} xxl={20} >
          <Table rowKey={'CityID'} columns={[
            { title: "Orden", dataIndex: 'CityOrderPos' },
            { title: "ID", dataIndex: 'CityID' },
            { title: "Nombre | Slug", render: (c: City) => <>{c.CityName}<br />{c.CitySlug}</> },
            { title: "Principal", render: (c: City) => <OTImage fileName={c.CityMainPhoto} /> },
            { title: "Grande", render: (c: City) => <OTImage fileName={c.CityBigPhoto} /> },
            { title: "Pais", render: (p: City) => <span>(ID: {p.CounID}) {p.countries?.CounName}</span> },
            { title: "Timezone", dataIndex: 'CityTimezone' },
            {
              title: "Acciones", render: (c: City) => <OTTableActions
                onTranslation={() => navigate('/cities/' + c.CityID + '/i18n')}
                onEdit={() => navigate('/cities/' + c.CityID + '/edit')}
              />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={ciudades} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default Ciudades;