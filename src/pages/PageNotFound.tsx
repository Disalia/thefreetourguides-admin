import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';

const PageNotFound = () => {

    const navigate = useNavigate();

    return (
        <Result
            status="404"
            title="404"
            subTitle="Lo siento, pero la página que solicita no existe."
            extra={<Button type="primary" onClick={() => navigate('/')}>Volver Al Inicio</Button>}
        />
    );
}

export default PageNotFound;