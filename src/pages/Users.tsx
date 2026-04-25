import { SearchOutlined, UserAddOutlined } from "@ant-design/icons";
import { Button, Col, Input, App, Row, Table } from "antd";
import { useEffect, useState } from "react";
import { getUsersWithTextQueryLimited } from "../providers/users.providers";
import { useNavigate } from 'react-router-dom';
import { userStates, userStatesConfirm } from "../constants/users";
import { deleteAllSessions } from "../providers/auth.providers";
import OTTableActions from "../components/OTTableActions";
import { Role } from "../constants/roles";
import OTLimitSelector from "../components/Selectors/OTLimitSelector";
import { queryLimits } from "../constants/queryLimits.constants";
import { green, } from '@ant-design/colors';
import { useUser } from "../hooks/userHooks";
import type { User } from "../types/api.types";

interface UserTableData {
  UserID: number;
  UserFirstName: string;
  UserLastName: string;
  UserEmail: string;
  UserIsConfirmed: boolean;
  UserIsEnabled: boolean;
  RoleName: string;
  RoleID: number;
  ProvID?: number;
  ProvName?: string;
}

// Extended User interface to include additional properties returned by the API
interface ExtendedUser extends User {
  UserIsConfirmed: boolean;
  UserIsEnabled: boolean;
  RoleName?: string;
  RoleID?: number;
  ProvID?: number;
  ProvName?: string;
}

const Users = () => {
  const navigate = useNavigate();
  const {message} = App.useApp();
  const [users, setUsers] = useState<UserTableData[]>([]);
  const [update, setUpdate] = useState<boolean>(true);
  const [query, setQuery] = useState<string>('');
  const [limit, setLimit] = useState<number>(queryLimits[0]);

  const { user } = useUser();
  const userId = user?.userId;

  useEffect(() => {
    const loadData = async () => {
      if (update) {
        try {
          const apiUsers = await getUsersWithTextQueryLimited(query, limit);
          // Transform API User data to UserTableData format
          const transformedUsers: UserTableData[] = apiUsers.map(user => {
            const extendedUser = user as ExtendedUser;
            
            return {
              UserID: extendedUser.UserID,
              UserFirstName: extendedUser.UserFirstName,
              UserLastName: extendedUser.UserLastName,
              UserEmail: extendedUser.UserEmail,
              UserIsConfirmed: extendedUser.UserIsConfirmed,
              UserIsEnabled: extendedUser.UserIsEnabled,
              RoleName: typeof extendedUser.RoleName === 'string' ? extendedUser.RoleName : '',
              RoleID: typeof extendedUser.RoleID === 'number' ? extendedUser.RoleID : 0,
              ProvID: typeof extendedUser.ProvID === 'number' ? extendedUser.ProvID : undefined,
              ProvName: typeof extendedUser.ProvName === 'string' ? extendedUser.ProvName : undefined
            };
          });
          setUsers(transformedUsers);
        } catch (error) {
          console.error("Error loading users:", error);
        }
        setUpdate(false);
      }
    };
    loadData();
  }, [update, query, limit]);

  const closeAllSessions = async (userId: number) => {
    try {
      const result = await deleteAllSessions(userId);
      // Type guard to check if result is an object with a message property
      const msg = typeof result === 'object' && result !== null && 'message' in result 
        ? (result as { message: string }).message 
        : String(result);
      message.success(msg);
    } catch (error) {
      console.error("Error closing sessions:", error);
      message.error("Failed to close sessions");
    }
  };

  return (
    <Row>
      <Col xxl={20} xl={22} md={24}>
        <Button style={{ float: 'right', marginBottom: 10 }}
          type="primary" onClick={() => navigate("/users/add")}
        ><UserAddOutlined />&nbsp;Agregar Usuario</Button>
      </Col>
      <Col xxl={20} xl={22} md={24}>
        <form onSubmit={e => { e.preventDefault(); setUpdate(true) }}>
          <Row>
            <Col lg={16}>
              <Input placeholder="Busqueda Por Texto Libre" value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </Col>
            <Col lg={4}>
              <OTLimitSelector onChange={setLimit} value={limit} style={{ width: '100%' }} />
            </Col>
            <Col lg={4}>
              <Button type='primary' htmlType='submit' style={{ width: '100%' }} icon={<SearchOutlined />}>Buscar</Button>
            </Col>
          </Row>
        </form>
      </Col>
      <Col xxl={20} xl={22} md={24}>
        <Table rowKey={'UserID'} columns={[
          { title: "ID", dataIndex: "UserID" },
          {
            title: "Nombre Apellido/s", render: (u: UserTableData) =>
              <>{u.UserFirstName} {u.UserLastName} {u.UserID == userId && <span style={{ color: green[5] }}>[Actual]</span>}</>
          },
          { title: "Correo Electrónico", dataIndex: "UserEmail" },
          { title: "Confirmado", render: (u: UserTableData) => userStatesConfirm[u.UserIsConfirmed ? 1 : 0] },
          { title: "Habilitado", render: (u: UserTableData) => userStates[u.UserIsEnabled ? 1 : 0] },
          {
            title: "Rol", render: (u: UserTableData) =>
              <>
                {u.RoleName}
                {u.RoleID == Role.PROVIDER
                  ? <><br /><a href={`/providers/${u.ProvID}/edit`}>{u.ProvName}</a></>
                  : null
                }
              </>
          },
          {
            title: "Acciones", render: (u: UserTableData) => <OTTableActions
              onAffiliate={() => navigate(`/users/${u.UserID}/userAffiliates`)}
              onCompany={() => navigate(`/users/${u.UserID}/userProviders`)}
              onDesktop={() => navigate(`/users/${u.UserID}/userRoles`)}
              onEdit={() => navigate(`/users/${u.UserID}/edit`)}
              onLogout={() => closeAllSessions(u.UserID)}
            />
          }
        ]} locale={{ emptyText: 'No hay registros' }} dataSource={users} />
      </Col>
    </Row>
  );
};

export default Users;