import { PlusCircleOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, App, Modal, Row, Table } from "antd";
import { useState, useEffect } from 'react';
import { useParams } from "react-router-dom";
import OTConfirmation from "../../components/OTConfirmation";
import OTTableActions from "../../components/OTTableActions";
import OTTourSelector from "../../components/Selectors/OTTourSelector";
import { createProviderTour, deleteProviderTour, getProviderToursByProvId, updateProviderTour } from "../../providers/providerTours.providers";
import type { ProviderTour } from "../../types/api.types";

interface ModalData {
  ProvTourID?: number;
  TourID?: number;
}

const ProviderTours = () => {
  const {message} = App.useApp();
  const { provId } = useParams<{ provId?: string }>();
  const [providerTours, setProviderTours] = useState<ProviderTour[]>([]);
  const [update, setUpdate] = useState<boolean>(true);

  const [showModal, setShowModal] = useState<boolean>(false);
  const [modalData, setModalData] = useState<ModalData>({});
  const [modalMode, setModalMode] = useState<boolean>(false); // true = editing, false = adding

  const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false);
  const [actionId, setActionId] = useState<number>(-1);

  useEffect(() => {
    const loadData = async () => {
      if (update && provId) {
        try {
          const pT = await getProviderToursByProvId(Number(provId));
          // Map the API response to our extended ProviderTour interface
          const extendedProviderTours = pT.map(providerTour => ({
            ...providerTour,
          }));
          setProviderTours(extendedProviderTours);
        } catch (error) {
          console.error("Error loading provider tours:", error);
        }
        setUpdate(false);
      }
    };
    loadData();
  }, [update, provId]);

  const handleOpenAddModal = () => {
    setModalMode(false);
    setModalData({});
    setShowModal(true);
  };

  const handleOpenEditModal = (data: ProviderTour) => {
    setModalMode(true);
    setModalData(data);
    setShowModal(true);
  };

  const handleSubmitCreate = async () => {
    if (!provId) return;

    const data = {
      ProvID: parseInt(provId),
      TourID: modalData.TourID
    };

    try {
      const response = await createProviderTour(data);

      if (response.ProvTourID) {
        message.success('Autorización creada con éxito');
        setUpdate(true);
        setShowModal(false);
      } else {
        message.error('Error al crear la autorización. Parece ser que ya existe una autorización para este proveedor y tour');
      }
    } catch (error) {
      console.error("Error creating provider tour:", error);
      message.error("Failed to create provider tour");
    }
  };

  const handleSubmitEdit = async () => {
    if (!modalData.ProvTourID || !provId) return;

    const data = {
      ProvID: parseInt(provId),
      TourID: modalData.TourID,
      ProvTourID: modalData.ProvTourID
    };

    try {
      const response = await updateProviderTour(modalData.ProvTourID!.toString(), data);

       if (response.ProvTourID) {
        message.success('Autorización actualizada con éxito');
        setUpdate(true);
        setShowModal(false);
      } else {
        message.error('Error al actualizar la autorización. Parece ser que ya existe una autorización para este proveedor y tour');
      }
    } catch (error) {
      console.error("Error updating provider tour:", error);
      message.error("Failed to update provider tour");
    }
  };

  const handleStartDelete = (data: ProviderTour) => {
    setActionId(data.ProvTourID);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (actionId === -1) return;

    try {
      await deleteProviderTour(actionId.toString());

      setShowDeleteModal(false);
      setActionId(-1);

      message.success('Autorización eliminada con éxito');
      setUpdate(true);
    } catch (error) {
      console.error("Error deleting provider tour:", error);
      message.error("Failed to delete provider tour");
    }
  };

  return (
    <>
      <OTConfirmation
        visible={showDeleteModal}
        onOk={handleDelete}
        onCancel={async () => setShowDeleteModal(false)}
        title={'Eliminar Autorización'}
      >¿Está seguro que desea eliminar esta autorización? Puede volver a agregarla en cualquier momento.</OTConfirmation>
      <ModalProviderTour
        editing={modalMode}
        show={showModal}
        data={modalData}
        setData={setModalData}
        onClose={() => setShowModal(false)}
        onSave={modalMode ? handleSubmitEdit : handleSubmitCreate}
      />
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'Proveedores' },
        { title: provId },
        { title: 'Autorización Tours' }
      ]} />

      <Row>
        <Col lg={24} xl={20} xxl={16}>
          <Button type='primary' style={{ float: 'right' }}
            onClick={handleOpenAddModal}>
            <PlusCircleOutlined />Agregar Autorización
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
          <Table rowKey={'ProvTourID'} columns={[
            { title: "ID", dataIndex: 'ProvTourID' },
            { title: "Tour", render: (p: ProviderTour) => <>{p.tours?.TourName || ''}</> },
            { title: 'ID Tour', dataIndex: 'TourID' },
            {
              title: "Acciones", render: (p: ProviderTour) =>
                <OTTableActions
                  onEdit={() => handleOpenEditModal(p)}
                  onDelete={() => handleStartDelete(p)}
                />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={providerTours} />
        </Col>
      </Row>
    </>
  );
};

interface ModalProviderTourProps {
  editing: boolean;
  show: boolean;
  data: ModalData;
  setData: React.Dispatch<React.SetStateAction<ModalData>>;
  onClose: () => void;
  onSave: () => void;
}

const ModalProviderTour = ({ editing, show, data, setData, onClose, onSave }: ModalProviderTourProps) => {
  const [loading, setLoading] = useState<boolean>(false);

  const handleSave = async () => {
    setLoading(true);
    await onSave();
    setLoading(false);
  };

  return (
    <Modal open={show} // Use 'open' instead of 'visible' for newer versions of Ant Design
      onCancel={onClose}
      onOk={handleSave} loading={loading}
      title={editing ? `Editar Autorización ${data.ProvTourID}` : 'Agregar Autorización'}
      okText={'Guardar'}
      cancelText={'Cancelar'}
    >
      <OTTourSelector value={data.TourID} style={{ width: '100%' }}
        onChange={(value) => setData({ ...data, TourID: value })}
      />
    </Modal>
  );
};

export default ProviderTours;