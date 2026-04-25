import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { getCityTranslations, getCityById, deleteCityTranslationById } from "../../providers/apis.providers";
import type { CityTranslation } from "../../types/api.types";

const CiudadI18n = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { cityId } = useParams<{ cityId?: string }>();
  const [traducciones, setTraducciones] = useState<CityTranslation[]>([]);
  const [nombreCiudad, setNombreCiudad] = useState<string>('Cargando...');
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && cityId) {
        try {
          const cityTranslations = await getCityTranslations(parseInt(cityId as string, 10));
          setTraducciones(cityTranslations);
          const { CityName: cityName } = await getCityById(parseInt(cityId as string, 10));
          setNombreCiudad(cityName);
        } catch (error) {
          console.error("Error loading city translations:", error);
        }
        setLoading(false);
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar, cityId]);

  const eliminarCiudad = async (id: number) => {
    try {
      const success = await deleteCityTranslationById(id);
      if (success) {
        message.success('La traducciones ha sido eliminada.');
        setActualizar(true);
      } else {
        message.error('Error eliminando la traducción.');
      }
    } catch (error) {
      console.error("Error deleting city translation:", error);
      message.error("Failed to delete city translation");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Ciudad' },
        { title: nombreCiudad },
        { title: 'Traducciones' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/cities/' + cityId + '/i18n/add')}>
            <PlusCircleOutlined />Agregar Traducción
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'CityTranID'} columns={[
            { title: "ID", dataIndex: 'CityTranID' },
            { title: "Idioma | I18n", render: (c: CityTranslation) => (c.locales?.LocaName + ' | ' + c.locales?.LocaI18nCode) },
            { title: "Página Inicio", render: ({ CityTranMainPage: mp }: CityTranslation) => (mp ? "Sí" : "No") },
            { title: "Nombre", dataIndex: 'CityTranName' },
            { title: "Hook", dataIndex: 'CityTranHook' },
            {
              title: "Acciones", render: (c: CityTranslation) => 
                <OTTableActions
                  onEdit={() => navigate(`/cities/${cityId}/i18n/${c.CityTranID}/edit`)}
                  onDelete={() => eliminarCiudad(c.CityTranID)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={traducciones} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default CiudadI18n;