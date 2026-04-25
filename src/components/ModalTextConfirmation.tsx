import { Input, message, Modal, } from "antd";
import { useState } from "react";
import { cleanUrl } from "../constants/urls.constants";
import type { ButtonType } from "antd/es/button";

const ModalTextConfirmation = ({
    onConfirm, onClose, okType = 'primary'
}: {
    onConfirm: () => void,
    onClose: () => void,
    okType?: ButtonType
}) => {
    const [show, setShow] = useState(true);
    const [text, setText] = useState('');

    const handleClose = () => {
        setShow(false);
        setTimeout(() => onClose(), 300); //respect the animation        
    }

    const onOk = () => {
        if (text == cleanUrl) {
            handleClose();
            onConfirm();
        } else {
            message.error('Texto de confirmación incorrecto');
            setText('');
        }
    }

    return (
        <Modal onOk={onOk}
            onCancel={handleClose}
            title={'Confirmación por Teclado'}
            open={show}
            okType={okType}
            okText={'Confirmar'}
            cancelText={'Cancelar'}
        >
            Está operación conlleva cambios importantes en el sistema. Es por eso que debe confirmar que desea realizar esta operación.
            <br />Escriba <b>{cleanUrl}</b> en el siguiente campo de texto para confirmar la operación.
            <form onSubmit={(e) => { e.preventDefault(); onOk(); }}>
                <Input placeholder="Texto Confirmación"
                    onChange={(e) => setText(e.target.value)}
                    value={text} style={{ marginTop: 10 }}
                />
            </form>
        </Modal>
    );
}

export default ModalTextConfirmation;