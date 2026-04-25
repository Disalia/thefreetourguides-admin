import { Breadcrumb, Col, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { getLocales } from "../providers/apis.providers";
import type { Locale } from "../types/api.types";

const Idiomas = () => {

    const [idiomas, setIdiomas] = useState<Locale[]>([]);

    useEffect(() => {
        const cargarData = async () => {
            const locales = await getLocales();
            setIdiomas(locales)
        }
        cargarData();
    }, []);


    return (
        <>
            <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[{ title: 'Idiomas' }]} />

            <Row>
                {/* <Col md={24}>
                    <Button type='primary' style={{ float: 'right' }} onClick={() => navigate('/users/add')}>
                        <UserAddOutlined />&nbsp;Agregar Usuario
                    </Button>
                </Col> */}
                <Col lg={24} xl={20} xxl={16} style={{ marginTop: 10 }}>
                    <Table columns={[
                    { title: "ID", dataIndex: 'LocaID' },
                    { title: "Nombre", dataIndex: 'LocaName' },
                    { title: 'Código i18n', dataIndex: 'LocaI18nCode' },
                ]} locale={{emptyText: 'No hay registros'}} dataSource={idiomas} />
                </Col>
        </Row>
        </>
    );
}

export default Idiomas;