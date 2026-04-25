import { Button, Result } from "antd";
import { useNavigate } from "react-router-dom";

const PageNotAllowed403 = () => {
    const navigate = useNavigate();
    return (
        <Result
            status="403"
            title="403"
            subTitle="Lo siento, pero no tienes permisos para acceder a esta página."
            extra={<Button type="primary" onClick={() => navigate('/')}>Volver Al Inicio</Button>}
        />
    );
}

export default PageNotAllowed403;