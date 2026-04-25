import { useState } from 'react';
import type { MessageInstance } from 'antd/es/message/interface';
import { loginUser } from '../providers/auth.providers';
import type { UserRole } from '../types/api.types';

export const useLogin = (messageApi?: MessageInstance) => {
    const urlParams = new URLSearchParams(window.location.search);
    const redirect = urlParams.get('redirect');
    const [datos, setDatos] = useState<Record<string, string>>({});

    const [showAskRole, setShowAskRole] = useState(false);
    const [rolesAvailable, setRolesAvailable] = useState<UserRole[]>([]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });

    const sendLoginForm = async (e: React.FormEvent<HTMLFormElement> | null, roleInfo?: Record<string, unknown>) => {
        e?.preventDefault();
        try {
            const token = await loginUser(datos.email, datos.password, roleInfo);
            
            // Ensure token is a string before storing
            if (typeof token === 'string') {
                localStorage.setItem("accessToken", token);
                window.location.href = (redirect as string) || '/';
            } else {
                if (messageApi) {
                    messageApi.error("Invalid token received from server");
                } else {
                    console.error("Invalid token received from server");
                }
            }

        } catch (err: unknown) {
            // Type guard to check if err is an object with response property
            if (err && typeof err === 'object' && 'response' in err) {
                const error = err as { response?: { status?: number; data?: { rolesAvailable?: unknown; message?: string } } };
                
                if (error.response?.status === 403 && error.response?.data?.rolesAvailable) {
                    setRolesAvailable(error.response.data.rolesAvailable as UserRole[]);
                    setShowAskRole(true);
                }
                else if (error.response?.data?.message) {
                    if (messageApi) {
                        messageApi.error(error.response.data.message);
                    } else {
                        console.error(error.response.data.message);
                    }
                }
                else {
                    if (messageApi) {
                        messageApi.error("An error occurred during login");
                    } else {
                        console.error("An error occurred during login");
                    }
                }
            }
            else if (err instanceof Error) {
                if (messageApi) {
                    messageApi.error(err.message);
                } else {
                    console.error(err.message);
                }
            }
            else {
                if (messageApi) {
                    messageApi.error("An unknown error occurred");
                } else {
                    console.error("An unknown error occurred");
                }
            }
        }
    }

    return {
        datos,
        showAskRole,
        rolesAvailable,
        handleChange,
        sendLoginForm,
        setShowAskRole
    }
}
