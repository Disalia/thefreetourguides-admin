import Layout, { Content, Footer } from "antd/lib/layout/layout";
import { useState, useEffect } from "react";
import useWindowSize from "../hooks/useWindowSize";
import BarraLateral from "./BarraLateral";
import BarraNav from "./BarraNav";

const OTAdminMainView = ({ children }: { children: React.ReactNode }) => {

    const { width } = useWindowSize();
    const [isMobile, setIsMobile] = useState(false);
    const [visible, setVisible] = useState(false);

    useEffect(() => setIsMobile(width! < 992), [width]);

    return (
        <>
            <Layout style={{ minHeight: '100vh' }}>
                <BarraNav visible={visible} setVisible={setVisible} isMobile={isMobile} />
                <Layout className="site-layout">
                    <BarraLateral visible={visible} setVisible={setVisible} isMobile={isMobile} />
                    <Layout style={{ padding: '0 24px 24px' }}>
                        <Content
                            style={{
                                padding: '24px 0px',
                                margin: 0,
                                minHeight: 280,
                            }}
                        >{children}</Content>
                        <Footer style={{ textAlign: 'center' }}>TheFreetourGuides.com A Optimus Tours company</Footer>

                    </Layout>
                </Layout>
            </Layout>
        </>
    );
}

export default OTAdminMainView;