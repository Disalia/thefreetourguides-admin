import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTableActions from "../../components/OTTableActions";
import { getCountryTranslations, getCountryById, deleteCountryTranslationById } from "../../providers/apis.providers";
import type { CountryTranslation } from "../../types/api.types";

const PaisI18n = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { counId } = useParams<{ counId?: string }>();
  const [traducciones, setTraducciones] = useState<CountryTranslation[]>([]);
  const [nombrePais, setNombrePais] = useState<string>('Cargando...');
  const [actualizar, setActualizar] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const cargarData = async () => {
      if (actualizar && counId) {
        try {
          const countriesTranslations = await getCountryTranslations(Number(counId));
          setTraducciones(countriesTranslations);
          const { CounName: counName } = await getCountryById(Number(counId));
          setNombrePais(counName);
        } catch (error) {
          console.error("Error loading country translations:", error);
        }
        setLoading(false);
        setActualizar(false);
      }
    };
    cargarData();
  }, [actualizar, counId]);

  const eliminarPais = async (id: number) => {
    try {
      const success = await deleteCountryTranslationById(id);
      if (success) {
        message.success('La traducciones ha sido eliminada.');
        setActualizar(true);
      } else {
        message.error('Error eliminando la traducción.');
      }
    } catch (error) {
      console.error("Error deleting country translation:", error);
      message.error("Failed to delete country translation");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Paises' },
        { title: nombrePais },
        { title: 'Traducciones' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/countries/' + counId + '/i18n/add')}>
            <PlusCircleOutlined />Agregar Traducción
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'CounTranID'} columns={[
            { title: "ID", dataIndex: 'CounTranID' },
            { title: "Idioma | I18n", render: (c: CountryTranslation) => (c.locales.LocaName + ' | ' + c.locales.LocaI18nCode) },
            { title: "Traducción", dataIndex: 'CounTranName' },
            {
              title: "Acciones", render: (c: CountryTranslation) => 
                <OTTableActions
                  onEdit={() => navigate(`/countries/${counId}/i18n/${c.CounTranID}/edit`)}
                  onDelete={() => eliminarPais(c.CounTranID)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={traducciones} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default PaisI18n;