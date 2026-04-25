import { App, Spin } from "antd";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../hooks/userHooks";
import { deleteActualSession } from "../providers/auth.providers";

const Logout = () => {
    const {message} = App.useApp();
    const navigate = useNavigate();
    const { setUser } = useUser();

    useEffect(() => {
        const logout = async () => {
            try {
                await deleteActualSession();
            } catch (error) {
                console.error("Error logging out:", error);
            } finally {
                localStorage.removeItem("accessToken");
                message.success("You have been logged out successfully.");
                if (setUser) {
                    setUser({ logged: false });
                }
                navigate("/login");
            }
        };
        
        logout();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <Spin size="large" /> Logging Out
        </div>
    );
}

export default Logout;