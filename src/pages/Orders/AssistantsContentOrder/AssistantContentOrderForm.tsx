import { SaveOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Card, Col, Input, App, Row } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTTourSelector from "../../../components/Selectors/OTTourSelector";
import { getTourById } from "../../../providers/apis.providers";
import { createAssistantContentOrder, getAssistantContentOrderById, updateAssistantContentOrder } from "../../../providers/assistantsContentOrder.providers";

interface AssistantData {
  AssiContID?: number;
  OrdeID?: number;
  TourID?: number;
  TourName?: string;
  AssiContFullname?: string;
  AssiContIdentification?: string;
  AssiContCountry?: string;
  AssiContCountryProvince?: string;
  AssiContAge?: number;
  [key: string]: string | number | undefined; // Index signature for dynamic properties
}

interface TourData {
  AskTourFullname?: boolean;
  AskTourIdentification?: boolean;
  AskTourCountry?: boolean;
  AskTourCountryProvince?: boolean;
  AskTourAge?: boolean;
  [key: string]: boolean | undefined; // Index signature for dynamic properties
}

const AssistantContentOrderForm = ({ editing }: { editing: boolean }) => {
  const { ordeId, assiContId } = useParams<{ ordeId?: string; assiContId?: string }>();
  const {message} = App.useApp();
  const navigate = useNavigate();

  const [datos, setDatos] = useState<AssistantData>({});

  const [tourData, setTourData] = useState<TourData>({});

  const [loading, setLoading] = useState<boolean>(editing);

  const [loadingTourData, setLoadingTourData] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      if (editing && assiContId) {
        try {
          const data = await getAssistantContentOrderById(parseInt(assiContId, 10));
          // Create a new object with the correct type
          const assistantData: AssistantData = {
            AssiContID: data.AssiContID,
            OrdeID: data.OrdeID,
            TourID: data.TourID,
            TourName: data.TourName,
            AssiContFullname: data.AssiContFullname,
            AssiContIdentification: data.AssiContIdentification,
            AssiContCountry: data.AssiContCountry,
            AssiContCountryProvince: data.AssiContCountryProvince,
            AssiContAge: data.AssiContAge,
          };
          setDatos(assistantData);
        } catch (error) {
          console.error("Error loading assistant data:", error);
        }
        setLoading(false);
      }
    };
    loadData();
  }, [editing, assiContId]);

  useEffect(() => {
    setLoadingTourData(true);
  }, [datos.TourID]);

  useEffect(() => {
    const loadTourData = async () => {
      if (loadingTourData && datos.TourID) {
        try {
          const t = await getTourById(datos.TourID);
          // Create a new object with the required properties and index signature
          // Extend the Tour type to include the AskTour properties
          const extendedTour = t as typeof t & {
            AskTourFullname?: boolean;
            AskTourIdentification?: boolean;
            AskTourCountry?: boolean;
            AskTourCountryProvince?: boolean;
            AskTourAge?: boolean;
          };
          
          const tourData: TourData = {
            AskTourFullname: extendedTour.AskTourFullname,
            AskTourIdentification: extendedTour.AskTourIdentification,
            AskTourCountry: extendedTour.AskTourCountry,
            AskTourCountryProvince: extendedTour.AskTourCountryProvince,
            AskTourAge: extendedTour.AskTourAge,
          };
          setTourData(tourData);
        } catch (error) {
          console.error("Error loading tour data:", error);
        }
        setLoadingTourData(false);
      }
    };
    loadTourData();
  }, [loadingTourData, datos.TourID]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setDatos({ ...datos, [e.target.name]: e.target.value });

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();

    try {
      const data: AssistantData = {
        ...datos, OrdeID: ordeId ? parseInt(ordeId) : undefined, // Convert ordeId to number
      };

      if (editing && assiContId) {
        await updateAssistantContentOrder(parseInt(assiContId, 10), data);
      } else {
        await createAssistantContentOrder(data);
      }

      message.success(editing ? "Asistente actualizado." : "Asistente creado.");

      if (ordeId) {
        navigate(`/orders/${ordeId}/assistants`);
      }
    } catch (error) {
      console.error("Error saving assistant:", error);
      message.error("Failed to save assistant");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Reserva' },
        { title: ordeId },
        { title: 'Asistentes Nominativos' },
        ...(editing ? [
          { title: assiContId },
          { title: 'Editar' }
        ] : [
          { title: 'Agregar' }
        ])
      ]} />
      <Row>
        <Col md={24} lg={20} xl={16} xxl={12}>
          <Card title={editing ? 'Editar Asistente Nominativo' : 'Agregar Asistente Nominativo'}>
            {loading
              ? 'Cargando datos asistente...'
              : <>
                <form onSubmit={handleSubmit}>
                  <OTTourSelector style={{ width: '100%', marginBottom: 10 }}
                    onChange={(value) => setDatos({ ...datos, TourID: value })}
                    value={datos.TourID} ordeId={ordeId ? parseInt(ordeId, 10) : undefined}
                  />
                  {loadingTourData
                    ? 'Cargando datos del tour...'
                    : <>
                      {tourData.AskTourFullname
                        ? <Input placeholder='Nombre Completo'
                          name='AssiContFullname'
                          value={datos.AssiContFullname}
                          onChange={handleChange}
                          style={{ marginBottom: 10 }}
                        /> : null
                      }
                      {tourData.AskTourIdentification
                        ? <Input placeholder='Identificación'
                          name='AssiContIdentification'
                          value={datos.AssiContIdentification}
                          onChange={handleChange}
                          style={{ marginBottom: 10 }}
                        /> : null
                      }
                      {tourData.AskTourCountry
                        ? <Input placeholder='Nacionalidad'
                          name='AssiContCountry'
                          value={datos.AssiContCountry}
                          onChange={handleChange}
                          style={{ marginBottom: 10 }}
                        /> : null
                      }
                      {tourData.AskTourCountryProvince
                        ? <Input placeholder='País (Provincia para España)'
                          name='AssiContCountryProvince' // Corrected name
                          value={datos.AssiContCountryProvince}
                          onChange={handleChange}
                          style={{ marginBottom: 10 }}
                        /> : null
                      }
                      {tourData.AskTourAge
                        ? <Input placeholder='Edad'
                          name="AssiContAge"
                          value={datos.AssiContAge?.toString() || ''}
                          onChange={(e) => setDatos({ ...datos, AssiContAge: e.target.value ? parseInt(e.target.value, 10) : undefined })}
                          style={{ marginBottom: 10 }}
                        /> : null
                      }
                    </>
                  }
                  <Button type='primary' htmlType="submit"
                    style={{ float: 'right' }} icon={<SaveOutlined />}
                  >Guardar Datos</Button>
                </form>
              </>
            }
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default AssistantContentOrderForm;