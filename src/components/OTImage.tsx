import { Button, Modal } from "antd";
import { useState } from "react";
import { downloadFileFromURL, toUrlFile } from "../helpers/files";

const OTImage = ({ fileName }: { fileName: string }) => {
    const [visible, setVisible] = useState(false);

    const cerrar = () => setVisible(false)

    return (
        <>
            <Modal
                title="Visor de Imagen"
                open={visible} 
                styles={{ body: { padding: 0 } }}
                onCancel={cerrar}
                footer={[
                    <Button key="download" onClick={() => downloadFileFromURL(toUrlFile(fileName), fileName)}>Descargar</Button>,
                    <Button key="close" onClick={cerrar} type="primary">Cerrar</Button>,
                ]}
            >
                <center>
                    <img src={toUrlFile(fileName)} alt="image_"
                        style={{ maxWidth: 400, height: 'auto' }} />
                </center>
            </Modal>
            <img style={{ maxWidth: 150, height: 'auto', cursor: 'pointer' }} alt="image_"
                src={toUrlFile(fileName)} onClick={() => setVisible(true)} />
        </>
    );
}

export default OTImage;