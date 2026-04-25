import Modal from 'antd/lib/modal/Modal';
import { useEffect, useState } from 'react';


const OTConfirmation = ({ visible, onOk, onCancel, title = '', children, okText = 'Confirmar', cancelText = 'Cancelar' }: {
    visible: boolean,
    onOk: () => Promise<void>,
    onCancel: () => Promise<void>,
    title?: string,
    children: React.ReactNode,
    okText?: string,
    cancelText?: string
}) => {

    const [show, setShow] = useState(visible);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setShow(visible);
    }, [visible]);

    return (
        <Modal
            open={show}
            onOk={async () => {
                setLoading(true);
                await onOk();
                setLoading(false);
                setShow(false);
            }}
            onCancel={async () => {
                setLoading(true);
                await onCancel();
                setLoading(false);
                setShow(false)
            }}
            title={title}
            confirmLoading={loading}
            okText={okText} cancelText={cancelText}
        >{children}</Modal>
    );
}

export default OTConfirmation;