import { useUser } from '../hooks/userHooks';
import { Spin } from 'antd';
import DashboardAdmin from './Dashboard/DashboardAdmin';
import DashboardAffiliate from './Dashboard/DashboardAffiliate';
import DashboardProvider from './Dashboard/DashboardProvider';

const Dashboard = () => {
  const { user } = useUser();
  
  // Check if user is undefined
  if (!user) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spin size="large" />
      </div>
    );
  }
  
  const { roleId } = user;

  // Create an array of dashboard components indexed by role ID
  const dashboards = [
    null, // Index 0 - No role
    null, // Index 1 - Normal user
    <DashboardAdmin key="admin" />, // Index 2 - Admin
    <DashboardProvider key="provider" />, // Index 3 - Provider
    <DashboardAffiliate key="affiliate" /> // Index 4 - Affiliate
  ];

  return (
    <div>
      {roleId ? dashboards[roleId] : null}
    </div>
  );
};

export default Dashboard;