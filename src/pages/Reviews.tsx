import { PlusCircleOutlined, SearchOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Col, Input, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import OTTableActions from "../components/OTTableActions";
import { deleteReviewById, getReviewsWithQueries, updateReviewById } from "../providers/reviews.providers";
import { cutText } from "../utils/strings.utils";
import OTLimitSelector from "../components/Selectors/OTLimitSelector";
import { queryLimits } from "../constants/queryLimits.constants";
import type { Review } from "../types/api.types";

const Reviews = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [update, setUpdate] = useState<boolean>(true);
  const [query, setQuery] = useState<string>('');
  const [limit, setLimit] = useState<number>(queryLimits[0]);

  useEffect(() => {
    const cargarData = async () => {
      if (update) {
        try {
          const response = await getReviewsWithQueries({ search: query, limit });

          setReviews(response);
        } catch (error) {
          console.error("Error loading reviews:", error);
        }
        setLoading(false);
        setUpdate(false);
      }
    };
    cargarData();
  }, [update, query, limit]);

  const approveReview = async (id: number) => {
    try {
      await updateReviewById(id.toString(), { ReviTourApproved: true });
      message.success("Se ha aprobado la review.");
      setUpdate(true);
    } catch (error) {
      console.error("Error approving review:", error);
      message.error("Failed to approve review");
    }
  };

  const deleteReview = async (id: number) => {
    try {
      await deleteReviewById(id.toString());
      message.success("Se ha eliminado la review.");
      setUpdate(true);
    } catch (error) {
      console.error("Error deleting review:", error);
      message.error("Failed to delete review");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Reviews' }]} />

      <Row>
        <Col lg={24} xl={20} xxl={18}>
          <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/reviews/add')}>
            <PlusCircleOutlined />Agregar Review
          </Button>
        </Col>
        <Col lg={24} xl={20} xxl={18} style={{ marginTop: 10 }}>
          <form onSubmit={e => { e.preventDefault(); setUpdate(true) }}>
            <Input placeholder="Busqueda Por Texto Libre (Tour, Nombre, Email...)" value={query}
              onChange={e => setQuery(e.target.value)} style={{ padding: '0 0 0 10px' }}
              suffix={
                <>
                  <OTLimitSelector style={{ width: '100%' }} onChange={setLimit} value={limit} />
                  <Button type='primary' htmlType='submit' icon={<SearchOutlined />}>Buscar</Button>
                </>} />
          </form>
        </Col>
        <Col lg={24} xl={20} xxl={18}>
          <Table rowKey="ReviTourID" columns={[
            { title: "ID", dataIndex: 'ReviTourID' },
            { title: "Nombre", dataIndex: 'ReviTourName' },
            { title: "Correo Electrónico", dataIndex: 'ReviTourEmail' },
            { title: "Nota", dataIndex: 'ReviTourMark' },
            { title: "Tour", render: (r: Review) => <>(ID: {r.TourID}) {r.tours?.TourName}</> },
            { title: "Descripción", render: (r: Review) => cutText(r.ReviTourText) },
            {
              title: "Aprobada", render: (r: Review) => <span style={{ color: r.ReviTourApproved ? 'green' : 'red' }}>
                {r.ReviTourApproved ? "Aprobada" : "No Aprobada"}
              </span>
            },
            {
              title: "Acciones", render: (r: Review) => <OTTableActions
                onCheck={r.ReviTourApproved ? false : () => approveReview(r.ReviTourID)}
                onEdit={() => navigate('/reviews/' + r.ReviTourID + '/edit')}
                onDelete={() => deleteReview(r.ReviTourID)}
              />
            }
          ]} locale={{ emptyText: 'No hay registros' }} dataSource={reviews} loading={loading} />
        </Col>
      </Row>
    </>
  );
};

export default Reviews;