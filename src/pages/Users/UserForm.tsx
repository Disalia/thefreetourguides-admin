import { SaveOutlined, SendOutlined } from "@ant-design/icons";
import { Breadcrumb, Button, Card, Col, Input, App, Row } from "antd";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import OTInput from "../../components/OTInput";
import OTProviderSelector from "../../components/Selectors/OTProviderSelector";
import OTRoleSelector from "../../components/Selectors/OTRoleSelector";
import OTUserStateSelector from '../../components/Selectors/OTUserStateSelector';
import OTUserConfirmSelector from '../../components/Selectors/OTUserConfirmSelector';
import { Role } from "../../constants/roles";
import { createUser, getUserById, updateUserById, updateUserPasswordById, sendResetPassword } from "../../providers/users.providers";

interface UserData {
  UserID?: number;
  UserIsEnabled?: boolean;
  UserIsConfirmed?: boolean;
  UserFirstName?: string;
  UserLastName?: string;
  UserEmail?: string;
  UserPassword?: string;
  RoleID?: number;
  ProvID?: number;
}

const UserForm = ({ editing }: { editing: boolean }) => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const { userId } = useParams<{ userId?: string }>();
  const [datos, setDatos] = useState<UserData>({ UserIsEnabled: true, UserIsConfirmed: true });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      if (editing && userId) {
        try {
          const u = await getUserById(userId);
          
          setDatos(u);
        } catch (error) {
          console.error("Error loading user:", error);
        }
      }
      setLoading(false);
    };
    loadData();
  }, [editing, userId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => setDatos({ ...datos, [e.target.name]: e.target.value });

  const sendFormUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Map UserData to API User type
      const apiUserData = {
        UserID: datos.UserID, // If editing, keep the existing UserID
        UserFirstName: datos.UserFirstName,
        UserLastName: datos.UserLastName,
        UserEmail: datos.UserEmail,
        UserPhone: '' // The API requires this field, but we don't collect it in the form
      };
      
      // Add the additional fields that the API expects for create/update
      const additionalData = {
        UserIsEnabled: datos.UserIsEnabled,
        UserIsConfirmed: datos.UserIsConfirmed,
        RoleID: datos.RoleID,
        ProvID: datos.ProvID
      };

      if (editing && userId) {
        // For editing, we need to send both the user data and additional fields
        await updateUserById(userId, { ...apiUserData, ...additionalData });
      } else {
        // For creating, we need to send both the user data and additional fields
        await createUser({ ...apiUserData, ...additionalData });
      }

      message.success(`Usuario ${editing ? "editado" : "creado"} satisfactoriamente`);
      navigate("/users");
    } catch (error) {
      console.error("Error saving user:", error);
      message.error("Failed to save user");
    }
    setLoading(false);
  };

  const sendFormPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (userId) {
        await updateUserPasswordById(userId, datos.UserPassword || "");
        message.success(`Contraseña actualizada satisfactoriamente`);
        navigate("/users");
      }
    } catch (error) {
      console.error("Error updating password:", error);
      message.error("Failed to update password");
    }
    setLoading(false);
  };

  const sendReset = async () => {
    try {
      if (datos.UserEmail) {
        const info = await sendResetPassword(datos.UserEmail);
        // Type assertion for info object
        const infoTyped = info as { success?: boolean; message?: string };
        if (infoTyped.success) {
          message.success(infoTyped.message || 'Password reset sent');
        }
      }
    } catch (error) {
      console.error("Error sending reset password:", error);
      message.error("Failed to send reset password");
    }
  };

  return (
    <>
      <Breadcrumb style={{ marginTop: 0, marginBottom: 10 }} items={[
        { title: 'User' },
        ...(editing ? [{ title: `${datos.UserFirstName} ${datos.UserLastName}` }] : []),
        { title: editing ? 'Editar' : 'Agregar' }
      ]} />
      <Row>
        <Col md={24} lg={18} xl={14} xxl={12} style={{ paddingRight: 10, marginBottom: 10 }}>
          <Card title={(editing ? 'Editar' : 'Agregar') + " Usuario"}>
            <form onSubmit={sendFormUser}>
              <Row>
                <Col md={24} lg={12} style={{ marginBottom: 12, paddingRight: 5 }}>
                  <Input onChange={handleChange} name="UserFirstName"
                    value={datos.UserFirstName} placeholder={"Nombre"}
                  />
                </Col>
                <Col md={24} lg={12} style={{ marginBottom: 12, paddingLeft: 5 }}>
                  <Input onChange={handleChange} name="UserLastName"
                    value={datos.UserLastName} placeholder={"Apellido/s"}
                  />
                </Col>
                <Col md={24} lg={(editing ? 24 : 12)} style={{ marginBottom: 12, paddingRight: (editing ? 0 : 5) }}>
                  <Input onChange={handleChange} name="UserEmail"
                    value={datos.UserEmail} placeholder={"Correo Electrónico"}
                  />
                </Col>
                {editing ? null
                  : <Col md={24} lg={12} style={{ marginBottom: 12, paddingLeft: 5 }}>
                    <OTInput isPassword={true} onChange={handleChange} name="UserPassword"
                      value={datos.UserPassword} placeholder={"Contraseña"} style={{ marginBottom: 0 }}
                    />
                  </Col>
                }
                {editing
                  ? null
                  : <Col md={24} lg={12} style={{ marginBottom: 12, paddingRight: 5 }}>
                    <OTRoleSelector onChange={v => setDatos({ ...datos, RoleID: v })}
                      style={{ width: '100%' }} name="rolSelector" value={datos.RoleID}
                    />
                  </Col>
                }
                <Col md={24} lg={12} style={{ marginBottom: 12, paddingLeft: 5 }}>
                  <OTUserStateSelector onChange={v => setDatos({ ...datos, UserIsEnabled: !!v })}
                    style={{ width: '100%' }} value={datos.UserIsEnabled ? 1 : 0}
                  />
                </Col>

                {datos.RoleID == Role.PROVIDER && !editing
                  ? <Col md={24} lg={12} style={{ marginBottom: 12, paddingRight: 5 }}>
                    <OTProviderSelector onChange={v => setDatos({ ...datos, ProvID: v })}
                      style={{ width: '100%' }} value={datos.ProvID}
                    />
                  </Col>
                  : null
                }
                <Col md={24} lg={12} style={{ marginBottom: 12, paddingRight: 5 }}>
                  <OTUserConfirmSelector onChange={v => setDatos({ ...datos, UserIsConfirmed: !!v })}
                    style={{ width: '100%' }} value={datos.UserIsConfirmed ? 1 : 0}
                  />
                </Col>
                <Col md={24}>
                  <Button type="primary" htmlType="submit" style={{ float: 'right' }}
                    loading={loading}
                  ><SaveOutlined />Guardar Datos</Button>
                </Col>
              </Row>
            </form>

          </Card>

        </Col>
        {editing
          ? <Col md={24} lg={18} xl={10} xxl={6} style={{ paddingRight: 10 }}>
            <Card title={"Cambiar Contraseña"}>
              <form onSubmit={sendFormPassword}>
                <OTInput isPassword={true} onChange={handleChange} name="UserPassword"
                  value={datos.UserPassword} placeholder={"Contraseña"}
                />
                <Button type="primary" htmlType="submit" loading={loading}
                  style={{ float: 'right', marginTop: 12 }}
                ><SaveOutlined />Cambiar Contraseña</Button>
              </form>
              <Button loading={loading} onClick={sendReset}
                style={{ float: 'left', marginTop: 12 }}
              ><SendOutlined />Enviar Reset</Button>
            </Card>
          </Col>
          : null
        }
      </Row>
    </>
  );
};

export default UserForm;