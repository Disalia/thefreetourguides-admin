import React from 'react';
import { App, Row, Col, Card, Input, Button, Modal } from 'antd';
import { LoginOutlined, MailOutlined, ArrowRightOutlined } from '@ant-design/icons'
import OTInput from '../components/OTInput';
import type { UserRole } from '../types/api.types';
import { useLogin } from '../hooks/useLogin';

const LoginPage = () => {
    const { message: messageApi } = App.useApp();
    const {
        datos,
        showAskRole,
        rolesAvailable,
        handleChange,
        sendLoginForm,
        setShowAskRole
    } = useLogin(messageApi);

    // We need to pass the messageApi to the useLogin hook
    // Let's create a wrapper function for sendLoginForm that includes error messaging
    const handleSubmit = async (e: React.FormEvent<HTMLFormElement> | null, roleInfo?: Record<string, unknown>) => {
        e?.preventDefault();
        try {
            await sendLoginForm(e, roleInfo);
        } catch (err) {
            // Error handling is done in useLogin hook
            console.error(err);
        }
    };

    return (
        <>
            <ModalSelectRole
                show={showAskRole}
                onClose={() => setShowAskRole(false)}
                onClickRole={(roleInfo: Record<string, unknown>) => handleSubmit(null, roleInfo)}
                roles={rolesAvailable}
            />
            <Row>
                <Col sm={24} md={18} lg={14} xl={10} xxl={8} style={{ margin: '20px auto', padding: '0 5em' }}>
                    <Card title="Login">
                        <form onSubmit={handleSubmit}>
                            <Input prefix={<MailOutlined />}
                                placeholder="Correo Electrónico"
                                name="email" onChange={handleChange}
                                value={datos.email}
                            />
                            <OTInput placeholder="Contraseña" isPassword={true}
                                name="password" onChange={handleChange}
                                value={datos.password} style={{ marginTop: 10 }}
                            />
                            <Button style={{ float: 'right', marginTop: 10 }}
                                type="primary" htmlType="submit"
                            ><LoginOutlined />Login</Button>
                        </form>
                    </Card>
                </Col>
            </Row>
        </>
    );
}

const ModalSelectRole = ({ show, onClose, roles, onClickRole }: { show: boolean, onClose: () => void, roles: UserRole[], onClickRole: (roleInfo: Record<string, unknown>) => void }) => {
    return (
        <Modal
            title="Seleccione un rol"
            open={show}
            onCancel={onClose}
            footer={null}
        >
            <div>
                {roles.map(role =>
                    <RoleItem key={'role-' + role.UserRoleID}
                        onClick={() => onClickRole({ userRoleAsked: role.UserRoleID, provId: role.ProvID })}
                    >{role.RoleName}{role.ProvName ? ` - ${role.ProvName}` : ''}
                    </RoleItem>
                )
                }
            </div>
        </Modal >

    );
}

const RoleItem = ({ children, onClick }: { children: React.ReactNode, onClick: () => void }) => {
    return (
        <>
            <hr style={{ padding: 0, margin: 0 }} />
            <div className='role-item' onClick={onClick}>
                {children}
                <ArrowRightOutlined style={{ float: 'right', marginTop: 5 }} />
            </div>
        </>
    );
}

export default LoginPage;