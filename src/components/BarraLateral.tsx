import { Drawer, Menu } from "antd";
import type { MenuProps } from "antd";
import Sider from "antd/lib/layout/Sider";
import {
    UserOutlined,
    GlobalOutlined,
    DashboardOutlined,
    GroupOutlined,
    ControlOutlined,
    AimOutlined,
    FlagOutlined,
    ScheduleOutlined,
    BookOutlined,
    AppstoreOutlined,
    OrderedListOutlined,
    StarOutlined,
    ApiOutlined,
    PercentageOutlined,
    HistoryOutlined,
    CalendarOutlined,
    ExportOutlined
} from '@ant-design/icons';
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "../hooks/userHooks";
import { Role } from "../constants/roles";


const elementosMenu = [
    {
        redirect: '/',
        title: 'Resumen',
        icon: <DashboardOutlined />,
    },
    {
        redirect: '/contentOrders',
        title: 'Contenido Reservas',
        icon: <BookOutlined />,
        onlyRoles: [Role.ADMIN, Role.PROVIDER]
    },
    {
        redirect: '/orders',
        title: 'Reservas',
        icon: <BookOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/rollcall',
        title: 'Pasar Lista',
        icon: <OrderedListOutlined />,
        onlyRoles: [Role.ADMIN, Role.PROVIDER]
    },
    {
        redirect: '/cancelAsks',
        title: 'Cancelaciones',
        icon: <HistoryOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/countries',
        title: 'Paises',
        icon: <FlagOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/cities',
        title: 'Ciudades',
        icon: <AimOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/categories',
        title: 'Categorias',
        icon: <AppstoreOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/tours',
        title: 'Tours',
        icon: <ScheduleOutlined />,
        onlyRoles: [Role.ADMIN, Role.PROVIDER]
    },
    {
        redirect: '/reviews',
        title: 'Reseñas',
        icon: <StarOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/users',
        title: 'Usuarios',
        icon: <UserOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/providers',
        title: 'Proveedores',
        icon: <GroupOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/exports',
        title: 'Exportador',
        icon: <ExportOutlined />,
        onlyRoles: [Role.ADMIN, Role.PROVIDER]
    },
    {
        redirect: '/affiliates',
        title: 'Afiliados',
        icon: <ApiOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/coupons',
        title: 'Cupones',
        icon: <PercentageOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/roles',
        title: 'Roles',
        icon: <ControlOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/languages',
        title: 'Idiomas',
        icon: <GlobalOutlined />,
        onlyRoles: [Role.ADMIN]
    },
    {
        redirect: '/placesAvailables',
        title: 'Horarios',
        icon: <CalendarOutlined />,
        onlyRoles: [Role.PROVIDER]
    }
];

const BarraLateral = ({ visible, setVisible, isMobile }: { visible: boolean, setVisible: (visible: boolean) => void, isMobile: boolean }) => {

    const [selected, setSelected] = useState(-1);
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);


    const { user } = useUser();
    const roleId = user?.roleId ?? 0;

    //Auto detect position side nav
    useEffect(() => {
        const mainRoute = '/' + location.pathname.split('/')[1];
        const index = elementosMenu.filter((e) => e.onlyRoles === undefined || e.onlyRoles.includes(roleId)).findIndex(e => e.redirect == mainRoute);
        setSelected(index)
    }, [location.pathname, roleId]);

    const redirigir = (path: string, key: number) => {
        navigate(path);
        setSelected(key);
    }

    // Define the type for our menu items
    type MenuItem = Required<MenuProps>['items'][number];

    // Function to create a menu item
    const createMenuItem = (
        label: React.ReactNode,
        key: React.Key,
        icon?: React.ReactNode,
        children?: MenuItem[],
        onClick?: () => void,
        style?: React.CSSProperties
    ): MenuItem => {
        return {
            key,
            icon,
            children,
            label,
            onClick,
            style
        } as MenuItem;
    };

    const FullMenu = () => {
        const menuItems: MenuItem[] = elementosMenu
            .filter((e) => e.onlyRoles === undefined || e.onlyRoles.includes(roleId))
            .map((e, i) => 
                createMenuItem(
                    e.title,
                    i.toString(),
                    e.icon,
                    undefined,
                    () => redirigir(e.redirect, i),
                    { marginTop: 0, width: '100%', marginLeft: 0, marginRight: 0 }
                )
            );

        return (
            <Menu 
                theme={isMobile ? 'light' : 'dark'} 
                selectedKeys={[selected.toString()]} 
                mode="inline" 
                items={menuItems}
            />
        );
    };

    return (
        isMobile
            ? <Drawer
                title="Menu"
                placement="left"
                onClick={() => setVisible(false)}
                onClose={() => setVisible(false)}
                open={visible}
            ><FullMenu /></Drawer>
            : <Sider collapsible collapsed={collapsed} onCollapse={() => setCollapsed(!collapsed)}>
                <FullMenu />
            </Sider>
    );
}

export default BarraLateral;