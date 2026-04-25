import { useRoutes } from 'react-router-dom';
import { BrowserRouter } from 'react-router-dom';
import { App as AntdApp, ConfigProvider } from 'antd';
import esES from 'antd/locale/es_ES';
import routes from './routes/routes.tsx';
import { UserProvider } from './context/UserContext';
import { FilterProvider } from './context/FilterContext';
import '@ant-design/v5-patch-for-react-19';
import './App.css';

// Configure dayjs locale
import dayjs from 'dayjs';
import 'dayjs/locale/es';
dayjs.locale('es');

function AppRoutes() {
  const routing = useRoutes(routes);
  return routing;
}

function App() {
  return (
    <BrowserRouter>
      <ConfigProvider
        locale={esES}
        theme={{
          token: {
            borderRadius: 0,
          },
        }}
      >
        <AntdApp>
          <UserProvider>
            <FilterProvider>
              <AppRoutes />
            </FilterProvider>
          </UserProvider>
        </AntdApp>
      </ConfigProvider>
    </BrowserRouter>
  );
}

export default App;