import { Button, Layout, Menu } from "antd";
import type { MenuProps } from "antd";
import { useNavigate } from "react-router-dom";
import Logo from '../assets/logo-tfg-icon.png';
import {
    LogoutOutlined, MenuOutlined
} from '@ant-design/icons';

const { Header } = Layout;

const elementosMenu = [
    {
        redirect: '/logout',
        icon: <LogoutOutlined />,
        title: 'Salir'
    }
];

const BarraNav = ({ visible, setVisible, isMobile }: { visible: boolean, setVisible: (visible: boolean) => void, isMobile: boolean }) => {

    const navigate = useNavigate();

    const redirigir = (path: string) => {
        navigate(path);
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

    // Create menu items based on whether we're in mobile view or not
    const menuItems: MenuItem[] = isMobile ? 
        [
            // Mobile view - only show menu button
            createMenuItem(
                <Button 
                    icon={<MenuOutlined />}
                    type="primary"
                    onClick={() => setVisible(!visible)}
                />,
                'menu-button',
                null,
                undefined,
                undefined,
                { padding: 0, border: 'none', background: 'transparent' }
            ),
            // Logo
            createMenuItem(
                <img src={Logo} style={{ height: 35 }} />,
                'logo',
                null,
                undefined,
                undefined,
                { pointerEvents: 'none', position: 'relative', left: 10 }
            ),
            // Logout button
            ...elementosMenu.map((e, i) => 
                createMenuItem(
                    e.title,
                    `item-${i}`,
                    e.icon,
                    undefined,
                    () => redirigir(e.redirect)
                )
            )
        ] :
        [
            // Desktop view - show logo and logout button
            // Logo
            createMenuItem(
                <img src={Logo} style={{ height: 65 }} />,
                'logo',
                null,
                undefined,
                undefined,
                { pointerEvents: 'none', position: 'relative', left: -35 }
            ),
            // Spacer item to push logout button to the right
            createMenuItem(
                '',
                'spacer',
                null,
                undefined,
                undefined,
                { flex: '1', minWidth: '1px' }
            ),
            // Logout button
            ...elementosMenu.map((e, i) => 
                createMenuItem(
                    e.title,
                    `item-${i}`,
                    e.icon,
                    undefined,
                    () => redirigir(e.redirect)
                )
            )
        ];

    return (
        <Header>
            <Menu theme="dark" mode="horizontal" selectedKeys={["0"]} items={menuItems} />
        </Header>
    );
}

export default BarraNav;