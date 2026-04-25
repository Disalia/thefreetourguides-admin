import { FileImageOutlined, InboxOutlined } from "@ant-design/icons";
import { Card, Col, App, Row } from "antd";
import Dragger from "antd/lib/upload/Dragger";
import type { RcFile, UploadFile } from "antd/lib/upload/interface";
import { useState } from "react";
import { cleanExtension } from "../utils/files.utils";

const OTInputFile = ({ 
  onChange, 
  title, 
  rowStyle, 
  extensions = ['jpeg', 'jpg', 'png', 'gif'], 
  previewUrl = false 
}: { 
  onChange: (file: RcFile | null) => void; 
  title: string; 
  rowStyle?: React.CSSProperties; 
  extensions?: string[]; 
  previewUrl?: string | false; 
}) => {
    const {message} = App.useApp();
    const [archivos, setArchivos] = useState<UploadFile[]>([]);

    const seleccionarArchivo = (v: { file: UploadFile; fileList: UploadFile[] }) => {
        if (v && v.file) {
            if (v.file.status === "removed") {
                setArchivos([]);
                onChange(null);
                return;
            }

            const extension = cleanExtension(v.file as RcFile);
            if (extensions.findIndex(e => e == extension) != -1) {
                if ((v.fileList?.length || 0) > 1) {
                    message.warning('Solo se puedo importar un archivo a la vez');
                }
                setArchivos([v.file]);
                onChange(v.file as RcFile);
            }
            else {
                let txt = `Solo se pueden importar los archivos con extensión:`;
                for (let i = 0; i < extensions.length; i++) {
                    txt += ` ${extensions[i]}`;
                    if (i == extensions.length - 1) txt += '.';
                    else txt += ',';
                }
                message.error(txt);
                setArchivos([]);
            }
        }
    }

    return (
        <Row style={{ ...rowStyle, marginBottom: archivos.length ? 35 : 10 }}>
            <Col md={24}>
                <label style={{ fontSize: 14, fontWeight: 500 }}>{title}</label>
            </Col>
            <Col md={12} style={{ marginTop: 10, paddingRight: 10 }}>
                <Dragger 
                  name='file' 
                  multiple={false}
                  onChange={seleccionarArchivo}
                  beforeUpload={() => false}
                  fileList={archivos}
                  style={{ maxHeight: 180, minHeight: 180 }}
                >
                    <p className="ant-upload-drag-icon">
                        <InboxOutlined />
                    </p>
                    <p className="ant-upload-text">Pulse o arrastre un archivo en esta area</p>
                    <p className="ant-upload-hint">
                        Solo se aceptan archivos de tipo: {extensions.join(', ').toUpperCase()}
                    </p>
                </Dragger>
            </Col>
            <Col md={12} style={{ marginTop: 10, paddingLeft: 10 }}>
                <Card styles={{ body: archivos.length || previewUrl ? { padding: 0 } : {} }}>
                    {previewUrl || archivos.length
                        ? <img alt="image_" src={archivos.length
                            ? URL.createObjectURL(archivos[0] as RcFile)
                            : previewUrl || ""} style={{ width: 'auto', maxHeight: 180, minHeight: 180 }}
                        />
                        : <center>
                            <FileImageOutlined style={{ fontSize: 30 }} />
                            <p style={{ marginTop: 15, fontSize: 18 }}>No hay imagen</p>
                        </center>
                    }
                </Card>
            </Col>
        </Row>
    );
}

export default OTInputFile;